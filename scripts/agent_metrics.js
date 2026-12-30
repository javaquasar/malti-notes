'use strict';

// Project-only local accounting. Never copy transcript text to the report.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createInterface } = require('node:readline');
const { createHash, randomUUID } = require('node:crypto');
const policy = require('./agent_policy.json');
const project = path.resolve(__dirname, '..');
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function plan(signals) {
  const roles = ['primary'];
  for (const signal of signals) {
    if (!Object.hasOwn(policy.signals, signal)) throw Error('Unknown signal. Use ' + Object.keys(policy.signals).join(', '));
    const role = policy.signals[signal];
    if (!roles.includes(role)) roles.push(role);
  }
  return {
    mode: policy.modes.find(m => roles.length - 1 <= m.maxHelpers).name,
    roles: Object.fromEntries(roles.map(role => [role, policy.budgets[role]])),
    target: roles.reduce((sum, role) => sum + policy.budgets[role], 0)
  };
}

function status(used, target) {
  if (!target) return 'unbudgeted';
  if (used >= target) return 'at-or-over';
  return used >= target * policy.warningFraction ? 'warning' : 'within';
}

// UUIDv7 embeds the creation time. Look up only the requested thread, including
// the two adjacent dates for machines whose local date differs from UTC.
function locate(sessions, id) {
  if (!uuid.test(id)) return null;
  const time = parseInt(id.replaceAll('-', '').slice(0, 12), 16);
  for (const offset of [0, -1, 1]) {
    const day = new Date(time + offset * 86400000).toISOString().slice(0, 10);
    const dir = path.join(sessions, ...day.split('-'));
    if (!fs.existsSync(dir)) continue;
    const name = fs.readdirSync(dir).find(n => n.startsWith('rollout-') && n.endsWith('-' + id + '.jsonl'));
    if (name) return path.join(dir, name);
  }
  return null;
}

function safeRole(label) {
  const name = String(label || '').split('/').pop().replaceAll('_', '-');
  // A role can have a task suffix when the parent thread already used the base name.
  return Object.keys(policy.budgets).find(role => role.startsWith('malti-')
    && (name === role || name.startsWith(role + '-'))) || 'other';
}

const tokenFields = ['input', 'cached', 'output'];
const fields = [...tokenFields, 'calls', 'compactions'];
function tokens(u) {
  if (!u || ![u.input_tokens, u.cached_input_tokens, u.output_tokens].every(n => Number.isSafeInteger(n) && n >= 0)
    || u.input_tokens < u.cached_input_tokens) return null;
  return { input: u.input_tokens, cached: u.cached_input_tokens, output: u.output_tokens };
}
const zeros = () => Object.fromEntries(fields.map(key => [key, 0]));
function add(target, row) {
  for (const key of fields) target[key] += row[key];
  if (row.firstCall) {
    target.firstCall ??= { input: 0, cached: 0, output: 0 };
    for (const key of tokenFields) target.firstCall[key] += row.firstCall[key];
  }
}
function measured(counts) {
  const uncached = counts.input - counts.cached;
  return { ...counts, uncached, used: uncached + counts.output };
}
function summarize(counts, target) {
  const usage = measured(counts);
  const firstCall = counts.firstCall ? measured(counts.firstCall) : null;
  return { ...usage, firstCall, subsequentUsed: firstCall ? usage.used - firstCall.used : null,
    target, status: status(usage.used, target) };
}

// Use one cumulative snapshot per turn. token_count events can duplicate usage
// and replace a real response with a context size at compaction.
function inProject(cwd) {
  if (typeof cwd !== 'string' || !path.isAbsolute(cwd)) return false;
  const relative = path.relative(project, cwd);
  return !path.isAbsolute(relative) && relative !== '..' && !relative.startsWith('..' + path.sep);
}

async function scan(file, thread, requested, parent = null) {
  const lines = createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
  let meta, active, selected = requested, partial = false;
  const turns = new Map(), helpers = new Map();
  for await (const line of lines) {
    const head = line.slice(0, 180);
    if (!/"type"\s*:\s*"(session_meta|turn_context|token_usage_record|compacted|task_started|task_complete|task_aborted|item_completed|function_call|custom_tool_call|web_search_call)"/.test(head)) continue;
    if (head.includes('"item_completed"') && !line.includes('SubAgentActivity')) continue;
    if (head.includes('"compacted"')) { if (active) active.compactions++; continue; }
    let event;
    try { event = JSON.parse(line); } catch { if (active) partial = true; continue; }
    const p = event.payload;
    if (!p) continue;
    if (event.type === 'session_meta') {
      meta = p;
      const owner = p.parent_thread_id || p.source?.subagent?.thread_spawn?.parent_thread_id || null;
      if (p.id !== thread || owner !== parent) throw Error('Wrong session or parent');
      continue;
    }
    const at = Date.parse(event.timestamp);
    if (event.type === 'event_msg' && p.type === 'task_started') {
      active = null;
      if (!uuid.test(p.turn_id)) continue;
      if (!parent && !requested) {
        selected = p.turn_id;
        turns.clear();
        helpers.clear();
        partial = false;
      }
      if ((parent ? p.root_turn_id : p.turn_id) !== selected) continue;
      active = { ...zeros(), cwd: meta?.cwd, start: at, end: at, completed: false, metered: false, issues: null };
      turns.set(p.turn_id, active);
      continue;
    }
    if (!active) continue;
    const row = p.turn_id ? turns.get(p.turn_id) : active;
    if (!row) continue;
    row.end = at;
    if (event.type === 'turn_context') {
      row.cwd = p.cwd;
    } else if (event.type === 'token_usage_record') {
      const cumulative = tokens(p.turn_token_usage);
      if (!cumulative) { partial = true; continue; }
      Object.assign(row, cumulative);
      row.metered = true;
      // A follow-up on an existing helper belongs entirely to subsequent work.
      if (row === turns.values().next().value && !row.firstCall && (row.input || row.output)) {
        row.firstCall = tokens(p.usage) ?? cumulative;
      }
    } else if (event.type === 'response_item' && ['function_call','custom_tool_call','web_search_call'].includes(p.type)) {
      row.calls++;
    } else if (event.type === 'event_msg' && p.type === 'item_completed' && p.item?.type === 'SubAgentActivity') {
      if (!parent && uuid.test(p.item.agent_thread_id)) helpers.set(p.item.agent_thread_id, safeRole(p.item.agent_path));
    } else if (event.type === 'event_msg' && ['task_complete','task_aborted'].includes(p.type)) {
      row.completed = true;
      if (Number.isSafeInteger(p.duration_ms) && p.duration_ms >= 0) row.end = row.start + p.duration_ms;
      active = null;
      if (parent) {
        const match = /^Review counts: found=(\d{1,5}) fixed=(\d{1,5})$/m.exec(p.last_agent_message || '');
        if (match && +match[2] <= +match[1]) row.issues = { found: +match[1], fixed: +match[2] };
      }
    }
  }
  if (!meta || !turns.size) throw Error('No matching turn in this transcript');
  const counts = zeros();
  let elapsedMs = 0, issues = null, completed = true;
  for (const row of turns.values()) {
    if (row.firstCall && (row.firstCall.cached > row.cached || row.firstCall.output > row.output
      || row.firstCall.input - row.firstCall.cached > row.input - row.cached)) {
      partial = true;
      row.firstCall = null;
    }
    add(counts, row);
    if (!row.metered) partial = true;
    if (!row.completed) completed = false;
    if (row.issues) issues = row.issues;
    elapsedMs += Math.max(0, row.end - row.start);
  }
  return { scoped: inProject(turns.get(selected)?.cwd), selected, helpers, counts, elapsedMs, partial, completed, issues, role: safeRole(meta.agent_role) };
}

async function collect({ sessions, thread, turn, output, found, fixed, release, current = false, hook = false }) {
  const file = locate(sessions, thread);
  if (!file) throw Error('Cannot locate the current Codex thread. Supply --thread and --turn for a local rollout.');
  const main = await scan(file, thread, turn);
  if (!main.scoped && (hook || !current || thread !== process.env.CODEX_THREAD_ID)) {
    throw Error('Turn outside this repository. For a Malti Notes task in the active external chat, use --current.');
  }
  const rows = new Map([['primary', { ...main.counts, elapsedMs: main.elapsedMs }]]);
  let partial = main.partial, missing = 0, review = null;
  for (const [id, label] of main.helpers) {
    const childFile = locate(sessions, id);
    let agent;
    try {
      if (childFile) agent = await scan(childFile, id, main.selected, thread);
    } catch { /* Missing or incompatible child logs must stay visible. */ }
    if (!agent) { missing++; continue; }
    const role = agent.role === 'other' ? label : agent.role;
    if (agent.partial || !agent.completed) partial = true;
    const row = rows.get(role) || { ...zeros(), elapsedMs: 0 };
    add(row, agent.counts);
    row.elapsedMs += agent.elapsedMs;
    rows.set(role, row);
    if (role === 'malti-reviewer' && agent.issues) {
      review ??= { found: 0, fixed: 0 };
      review.found += agent.issues.found;
      review.fixed += agent.issues.fixed;
    }
  }
  const total = zeros(), roles = {};
  let target = 0;
  for (const [role, row] of rows) {
    add(total, row);
    const budget = policy.budgets[role] ?? null;
    target += budget || 0;
    roles[role] = summarize(row, budget);
  }
  const key = createHash('sha256').update(thread + '/' + main.selected).digest('hex').slice(0, 24);
  fs.mkdirSync(output, { recursive: true, mode: 0o700 });
  const dest = path.join(output, key + '.json');
  const previous = fs.existsSync(dest) ? JSON.parse(fs.readFileSync(dest, 'utf8')) : {};
  if (previous.phase === 'complete' && !main.completed) throw Error('A complete snapshot already exists');
  const tier = release ?? previous.release?.tier;
  if (tier !== undefined && !Object.hasOwn(policy.releaseTargets, tier)) {
    throw Error('Choose --release simple, standard or complex');
  }
  const manual = found !== undefined || fixed !== undefined || previous.manual === true;
  const issues = manual ? {
    found: found ?? previous.issues?.found ?? review?.found ?? null,
    fixed: fixed ?? previous.issues?.fixed ?? review?.fixed ?? null
  } : (review || { found: null, fixed: null });
  if (!Object.values(issues).every(n => n === null || (Number.isSafeInteger(n) && n >= 0))
    || (issues.fixed !== null && (issues.found === null || issues.fixed > issues.found))) {
    throw Error('Provide valid issue counts with 0 <= fixed <= found');
  }
  const helpers = main.helpers.size;
  const mode = policy.modes.find(m => helpers <= m.maxHelpers)?.name || 'Complex';
  const report = {
    schema: 1, mode, helpers, missing, partial: partial || missing > 0,
    phase: main.completed ? 'complete' : hook ? 'stop' : 'checkpoint',
    elapsedMs: main.elapsedMs, manual, issues, total: summarize(total, missing || rows.has('other') ? null : target), roles
  };
  if (tier) {
    const { used } = report.total;
    const target = policy.releaseTargets[tier];
    report.release = { tier, used, target, status: status(used, target) };
  }
  const temp = path.join(output, '.' + randomUUID() + '.tmp');
  fs.writeFileSync(temp, JSON.stringify(report, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
  fs.renameSync(temp, dest);
  return { key, report };
}

function advisories(report) {
  const checks = { ...report.roles };
  if (report.helpers) checks.total = report.total;
  if (report.release) checks.release = report.release;
  const messages = [];
  for (const [label, row] of Object.entries(checks)) {
    if (row.status === 'warning') messages.push(label + ' >=80%: narrow reads and reuse evidence.');
    if (row.status === 'at-or-over') messages.push(label + ' >=100%: reassess scope, keep required checks and report overruns.');
  }
  return messages;
}

function progress(row) {
  return row.used + '/' + (row.target ?? '?') + ' ' + row.status;
}

async function run([action, ...args]) {
  if (action === 'plan') {
    console.log(JSON.stringify(plan(args)));
    return;
  }
  const hook = action === 'hook';
  if (!hook && action !== 'report' && action !== 'start') throw Error('Choose plan, start or report');
  const options = {};
  if (hook) {
    const event = JSON.parse(fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, ''));
    if (event.hook_event_name !== 'Stop' || !inProject(event.cwd)
      || !uuid.test(event.turn_id) || !uuid.test(event.session_id)) throw Error('Invalid project event');
    options.thread = event.session_id;
    options.turn = event.turn_id;
  } else {
    while (args.length) {
      const flag = args.shift();
      if (flag === '--current') { options.current = true; continue; }
      const value = args.shift();
      if (!['--thread','--turn','--found','--fixed','--release'].includes(flag) || !value) throw Error('Invalid report option');
      options[flag.slice(2)] = ['--fixed','--found'].includes(flag) ? Number(value) : value;
    }
  }
  if (options.current && options.thread) throw Error('Use --current only for the active thread');
  const home = process.env.CODEX_HOME || path.join(os.homedir(), '.codex');
  const { key, report } = await collect({
    sessions: path.join(home, 'sessions'), output: path.join(project, 'artifacts', 'agent-metrics'),
    thread: process.env.CODEX_THREAD_ID, ...options, hook
  });
  const advice = advisories(report);
  if (hook) {
    if (report.partial) advice.unshift('Malti Notes metrics incomplete. See npm run agents:metrics.');
    console.log(JSON.stringify(advice.length ? { systemMessage: advice.join(' ') } : {}));
    return;
  }
  const compact = action === 'start';
  if (!compact || report.partial) {
    console.log(key, report.mode, report.phase, report.partial ? 'INCOMPLETE' : '', 'missing helpers:', report.missing);
  }
  const rows = { ...report.roles, total: report.total };
  for (const [role, r] of Object.entries(rows)) {
    if (compact && role !== 'primary' && !(role === 'total' && report.helpers)) continue;
    const f = r.firstCall;
    const first = f ? 'input ' + f.input + ' cached ' + f.cached + ' uncached ' + f.uncached + ' used ' + f.used : 'pending';
    const detail = compact ? [] : ['cached', r.cached, 'calls', r.calls, 'compactions', r.compactions,
      Math.round((r.elapsedMs ?? report.elapsedMs) / 1000) + 's'];
    console.log(role, progress(r), '| first', first, '| later', r.subsequentUsed ?? '?', ...detail);
  }
  if (report.release) console.log('release', report.release.tier, progress(report.release));
  if (!compact) console.log('Issues', report.issues);
  const primary = report.roles.primary;
  if (compact && !advice.length && primary.firstCall?.used >= Math.min(primary.target, report.release?.target ?? Infinity) / 2) {
    console.log('First call used at least half the budget. Keep reads narrow and use a fresh chat for the next subject.');
  }
  for (const message of advice) console.log(message);
  if (report.partial) process.exitCode = 1;
}

if (require.main === module) run(process.argv.slice(2)).catch(error => {
  if (process.argv[2] === 'hook') {
    console.log(JSON.stringify({ systemMessage: 'Malti Notes metrics unavailable. Run npm run agents:metrics to diagnose.' }));
  } else {
    console.error(error.message);
    process.exitCode = 1;
  }
});
module.exports = { collect, plan, status };
