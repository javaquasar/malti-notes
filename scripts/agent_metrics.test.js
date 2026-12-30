'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { plan, collect, status } = require('./agent_metrics');
const policy = require('./agent_policy.json');
const project = path.resolve(__dirname, '..');

const id = n => '01a17e75-afa2-7ee1-b91c-' + String(n).padStart(12, '0');
const thread = id(1), turn = id(2);
const event = (type, fields = {}) => ({ type: 'event_msg', payload: { type, ...fields } });
const start = (t = turn, root = t) => event('task_started', { turn_id: t, root_turn_id: root });
const finish = (text = '') => event('task_complete', { last_agent_message: text, duration_ms: 750 });
const usage = (input = 100, cached = 70, output = 15) => ({
  type: 'token_usage_record', payload: { turn_token_usage: { input_tokens: input, cached_input_tokens: cached, output_tokens: output } }
});
const helper = (n, role = 'malti_reviewer') => event('item_completed', {
  item: { type: 'SubAgentActivity', agent_thread_id: id(n), agent_path: '/root/' + role }
});
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'malti-agents-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const sessions = path.join(dir,'sessions'), output = path.join(dir,'reports');
  const day = path.join(sessions,'2026','10','27');
  fs.mkdirSync(day,{ recursive:true });
  function write(n, entries, parent = thread) {
    const header = { type: 'session_meta', payload: { id: id(n), cwd: project, ...(n === 1 ? {} : { parent_thread_id: parent }) } };
    fs.writeFileSync(path.join(day, 'rollout-date-' + id(n) + '.jsonl'), [header,...entries]
      .map(e => JSON.stringify({ timestamp: '2026-10-27T18:44:15Z', ...e })).join('\n'));
  }
  return { write, dir, output, report: async options => (await collect({ thread, sessions, output, turn, ...options })).report };
}

test('one target per role, dynamic totals and named modes', () => {
  const all = Object.keys(policy.signals);
  assert.deepEqual([0,2,4,7].map(n => plan(all.slice(0,n)).mode), ['Light','Standard','Full','Complex']);
  assert.equal(plan(all).target,205000);
  assert.equal(plan(['interaction','interaction']).target,75000);
  assert.throws(() => plan(['constructor']));
  assert.deepEqual([79,80,100].map(n => status(n,100)),['within','warning','at-or-over']);
  for (const [name, budget] of Object.entries(policy.budgets)) {
    if (name === 'primary') continue;
    const profile = fs.readFileSync(path.join(project,'.codex','agents',name+'.toml'),'utf8');
    assert(profile.includes('Aim for ' + budget.toLocaleString('en-US') + ' uncached'));
  }
});

test('isolate turns, compaction, duplicate counters, private text and retry writes', async t => {
  const { write, report, output } = fixture(t);
  write(1,[start(id(7)),usage(9999),finish(),start(),usage(),usage(),event('token_count'),
    { type:'compacted', payload:{ message:'private' } },
    { type:'response_item', payload:{ type:'function_call', arguments:'private' } },
    helper(3,'malti_reviewer_law'),helper(3,'malti_reviewer_law'),finish('private'),{type:'response_item',payload:{type:'function_call'}},
    start(id(9)),usage(120),finish()]);
  write(3,[start(id(4),id(7)),usage(6000),finish(),start(id(5),turn),usage(),finish('Review counts: found=2 fixed=1')]);
  const r = await report();
  assert.equal(r.total.used,90);
  assert.equal(r.roles['malti-reviewer'].used,45);
  assert.deepEqual([r.helpers,r.total.calls,r.total.compactions,r.elapsedMs],[1,1,1,750]);
  assert.equal(r.issues.found,2);
  assert.equal((await report({ fixed:2 })).issues.fixed,2);
  assert.equal((await report()).issues.fixed,2);
  assert.equal(fs.readdirSync(output).length,1);
  assert(!JSON.stringify(r).includes('private') && !JSON.stringify(r).includes(thread));
  assert.equal((await report({ turn:undefined })).total.used,65);
});

test('sum independent reviews and update checkpoint counts', async t => {
  const { write, report } = fixture(t);
  write(1,[start(),helper(3),helper(4),usage()]);
  write(3,[start(id(7),turn),usage(),finish('Review counts: found=2 fixed=1')]);
  assert.equal((await report()).missing,1);
  write(4,[start(id(8),turn),usage(),finish('Review counts: found=1 fixed=0')]);
  const r = await report();
  assert.deepEqual(r.issues,{found:3,fixed:1});
  assert.equal(r.total.target,70000);
  assert.equal(r.roles['malti-reviewer'].used,90);
  await assert.rejects(report({fixed:4}));
});

test('missing data, wrong parent and unknown roles cannot show a clean budget', async t => {
  const { write, report } = fixture(t);
  write(1,[start(),helper(3,'private'),usage(),finish()]);
  write(3,[start(id(5),turn),usage(),finish()],id(9));
  assert.equal((await report()).partial,true);
  write(3,[start(id(5),turn),usage(),finish()]);
  const r = await report();
  assert.equal(r.total.status,'unbudgeted');
  assert.equal(r.roles.other.used,45);
  assert(!JSON.stringify(r).includes('private'));
  write(1,[start(),usage(1,2),finish()]);
  assert.equal((await report()).partial,true);
  write(1,[start(),{type:'turn_context', payload:{cwd:os.tmpdir()}},usage(),finish()]);
  await assert.rejects(report(),/outside/);
});

test('Stop emits JSON, stays local and does not block when data is missing', t => {
  const { write, dir } = fixture(t);
  const local = path.join(dir,'scripts');
  fs.mkdirSync(local);
  for (const file of ['agent_metrics.js','agent_policy.json']) fs.copyFileSync(path.join(__dirname,file),path.join(local,file));
  const config = JSON.parse(fs.readFileSync(path.join(project,'.codex','hooks.json'),'utf8'));
  const hook = config.hooks.Stop[0].hooks[0];
  assert.match(hook.command,/scripts\/agent_metrics\.js" hook$/);
  const invoke = (session_id, cwd = dir) => {
    const result = spawnSync(process.execPath,[path.join(local,'agent_metrics.js'),'hook'],{
      input:JSON.stringify({ session_id, turn_id:turn,cwd,hook_event_name:'Stop',last_assistant_message:'private' }),
      env:{ ...process.env,CODEX_HOME:dir },encoding:'utf8'
    });
    assert.equal(result.status,0);
    return JSON.parse(result.stdout);
  };
  write(1,[start(),{type:'turn_context',payload:{cwd:dir}},usage()]);
  assert(invoke(id(33)).systemMessage);
  assert(invoke(thread,os.tmpdir()).systemMessage);
  assert.deepEqual(invoke(thread),{});
  const folder=path.join(dir,'artifacts','agent-metrics');
  const raw=fs.readFileSync(path.join(folder,fs.readdirSync(folder)[0]),'utf8');
  assert(!raw.includes('private'));
  assert.equal(JSON.parse(raw).phase,'stop');
});
