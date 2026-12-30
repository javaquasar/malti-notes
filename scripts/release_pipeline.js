'use strict';

// Release operations are deliberately separate from the website's build scripts.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { parseArgs } = require('node:util');
const { setTimeout: sleep } = require('node:timers/promises');
const { withSnapshot, command, independentGitEnvironment } = require('./materials_git_gate');
const { suiteNames } = require('./functional_suites');
const { handoff, inventory, isPrivate, recommend } = require('./release_handoff');

const repo = 'javaquasar/malti-notes';
const workflow = 'build-pages-with-wasm.yml';
const root = path.resolve(__dirname, '..');
const git = (cwd, ...args) => command('git', args, cwd).toString('utf8').trimEnd();
const generated = {
  'assets/data/vocabulary_review_catalog.json': 'build_vocabulary_review_catalog',
  'assets/data/comprehensive_test_bank.json': 'build_comprehensive_test_bank',
  'assets/data/teaching_depth_report.json': 'build_teaching_depth_report',
  'assets/data/search-index.json': 'build_search_index',
  'service-worker.js': 'build_service_worker'
};

function checkScope(cwd, base, tree, head) {
  // Check every outgoing commit, including a file added and removed before HEAD.
  git(cwd, 'merge-base', '--is-ancestor', base, head);
  const files = git(cwd, 'diff', '--name-only', '--no-renames', '-z', base, tree).split('\0').filter(Boolean);
  const history = git(cwd, 'log', '--format=', '--name-only', '--no-renames', '-m', '-z', base + '..' + head);
  const blocked = [...new Set([...files, ...history.split('\0')].filter(isPrivate))];
  if (blocked.length) throw Error('Local-only paths in release (' + blocked.length + '): ' + blocked.slice(0, 3).join(', '));
  return files;
}

function checkAudio(cwd, base, snapshot) {
  const paths = text => (text.match(/\/audio\/[^"\r\n]+/g) || []).sort();
  const published = paths(git(cwd, 'show', base + ':service-worker.js'));
  const current = paths(fs.readFileSync(path.join(snapshot, 'service-worker.js'), 'utf8'));
  if (!published.length || JSON.stringify(published) !== JSON.stringify(current)) throw Error('Offline audio differs from the published inventory');
  return current.length;
}

function applyOutputs(cwd, dir, files) {
  for (const file of files) {
    if (!Object.hasOwn(generated, file)) throw Error('Unexpected output: ' + file);
    git(cwd, 'ls-files', '--error-unmatch', '--', file);
    if (git(cwd, 'status', '--porcelain', '--', file)) throw Error('Preserve edits to ' + file + ' before applying outputs');
    if (!fs.lstatSync(path.join(cwd, file)).isFile()) throw Error('Expected regular file: ' + file);
  }
  for (const file of files) fs.copyFileSync(path.join(dir, file), path.join(cwd, file));
}

function prepare(cwd, base, dir, run, apply) {
  const changed = [];
  for (const [file, builder] of Object.entries(generated)) {
    const target = path.join(dir, file);
    const before = fs.readFileSync(target);
    run(builder, 'node', ['scripts/' + builder + '.js'], dir);
    if (!before.equals(fs.readFileSync(target))) changed.push(file);
  }
  console.log('Audio inventory unchanged:', checkAudio(cwd, base, dir));
  if (changed.length && apply) applyOutputs(cwd, dir, changed);
  if (changed.length) console.log(apply ? 'Updated in working tree. Review and stage:' : 'Rebuild with --apply:', changed.join(', '));
  return changed;
}

function suitesFor(files, tier) {
  if (tier === 'complex' || files.some(f => /^assets\/(?:js|css)\/|^scripts\/functional/.test(f))) return suiteNames;
  const suites = new Set(['navigation-search']);
  if (tier === 'standard' || files.some(f => f.endsWith('.html') || f.startsWith('assets/data/'))) {
    suites.add('review-games');
    suites.add('visual-contracts');
  }
  if (files.includes('service-worker.js')) suites.add('offline-pwa');
  return [...suites];
}

function validate(dir, files, tier, run) {
  const npm = process.env.npm_execpath;
  if (!npm) throw Error('Use npm run release:validate');
  const pages = [...new Set(['index.html', 'today.html', ...files.filter(f => /^[\w-]+\.html$/.test(f) && fs.existsSync(path.join(dir, f)))])];
  const tooling = ['release:test','agents:check'].filter(name => Object.hasOwn(JSON.parse(fs.readFileSync(path.join(dir,'package.json'))).scripts,name));
  for (const script of [...tooling,'materials:check', 'course:lint', 'visual:smoke', 'release:check', 'a11y:check']) {
    run(script, 'node', [npm, 'run', script], dir, { A11Y_PAGES: pages.join(','), A11Y_VIEWPORTS: 'desktop,mobile' });
  }
  for (const suite of suitesFor(files, tier)) {
    run(suite, 'node', ['scripts/functional_check.js', '--suite', suite], dir, { FUNCTIONAL_SUITE: suite });
  }
  if (files.some(f => /study-session|today\.html|_exercises\.json/.test(f))) {
    run('study:check', 'node', [npm, 'run', 'study:check'], dir, { STUDY_SITE_ROOT: dir, STUDY_TEST_URL: '', STUDY_TEST_OUTPUT: path.join(dir, 'artifacts/study-session') });
  }
}

function publishGuard(cwd, confirmation, validation, tier) {
  const head = git(cwd, 'rev-parse', 'HEAD');
  const tree = git(cwd, 'rev-parse', 'HEAD^{tree}');
  const base = git(cwd, 'rev-parse', 'refs/remotes/origin/main');
  if (confirmation !== head || git(cwd, 'branch', '--show-current') !== 'main') throw Error('Specify --confirm with the full reviewed main HEAD');
  const urls = git(cwd, 'remote', 'get-url', '--push', '--all', 'origin').split(/\r?\n/);
  const mirror = spawnSync('git',['config','--bool','--get','remote.origin.mirror'],{cwd,encoding:'utf8'});
  if (mirror.status !== 1 && (mirror.status !== 0 || mirror.stdout.trim() !== 'false')) throw Error('Mirror push is not allowed');
  if (urls.length !== 1 || !['https://github.com/', 'git@github.com:'].some(prefix => [prefix + repo, prefix + repo + '.git'].includes(urls[0]))) throw Error('Unexpected push destination');
  if (base === head) throw Error('Already pushed. Use release:watch or release:verify.');
  if (git(cwd, 'write-tree') !== tree || validation?.status !== 'PASS' || validation.tree !== tree || validation.base !== base || validation.tier !== tier) {
    throw Error('Validate this exact tree, base and mode before publishing');
  }
  checkScope(cwd, base, tree, head);
  return { head, base };
}

function checkJobs(run,sha) {
  if (run.headSha !== sha || run.conclusion !== 'success') throw Error('Actions result mismatch');
  for (const name of ['quality','build','deploy']) {
    if (!run.jobs.some(job=>job.name === name)) throw Error('Missing Actions job: ' + name);
  }
  for (const group of ['functional','visual']) {
    if (!run.jobs.some(job=>job.name.startsWith(group + ' ('))) throw Error('Missing Actions group: ' + group);
  }
  const failed = run.jobs.filter(job=>job.conclusion !== 'success');
  if (failed.length) throw Error('Incomplete jobs: ' + failed.map(j=>j.name).join(', '));
  const build = run.jobs.find(job=>job.name === 'build');
  if (!build.steps.some(step=>step.name === 'Build Rust WASM bundle' && step.conclusion === 'success')) throw Error('WASM build not verified');
  console.log('Actions:',run.jobs.length,'jobs passed including WASM and Pages');
}

function checkRemote(remote,sha) {
  if (remote() !== sha) throw Error('Remote main does not match the requested SHA');
}

async function watch(sha, get, pause = sleep, timeout = 45 * 60 * 1000) {
  const deadline = Date.now() + timeout;
  let previous = '', failures = 0;
  while (Date.now() < deadline) {
    let run;
    try {
      const runs = get(sha);
      run = runs.find(row => row.headSha === sha && row.event === 'push' && row.headBranch === 'main');
      failures = 0;
    } catch (error) {
      if (++failures > 3) throw error;
    }
    const state = run ? run.status + ' ' + run.url : 'waiting for push workflow';
    if (state !== previous) console.log(state);
    previous = state;
    if (run?.status === 'completed') {
      if (run.conclusion !== 'success') throw Error('Actions ' + run.conclusion + ': ' + run.url);
      return run;
    }
    await pause(20000);
  }
  throw Error('Workflow timeout. Resume with release:watch -- --sha ' + sha);
}

function reporter(folder, action, env) {
  fs.mkdirSync(folder, {recursive:true});
  const started = Date.now();
  const log = path.join(folder, action + '-' + started + '.log');
  const steps = [];
  function run(name, exe, args, cwd, extra = {}) {
    const start = Date.now();
    const result = spawnSync(exe === 'node' ? process.execPath : exe, args, {
      cwd, env: { ...env, PLAYWRIGHT_USE_BUNDLED: '1', GH_PROMPT_DISABLED: '1', ...extra },
      maxBuffer: 32 * 1024 * 1024, encoding:'utf8', windowsHide:true,
      timeout: exe === 'gh' ? 60000 : 30 * 60 * 1000
    });
    const output = (result.stdout || '') + (result.stderr || '') + (result.error?.message || '');
    fs.appendFileSync(log, '\n--- ' + name + ' ---\n' + output + '\n');
    if (name !== 'poll') steps.push({ name, ok: result.status === 0, ms: Date.now() - start });
    if (result.status !== 0) throw Error(name + ' failed: ' + output.trim().slice(-440));
    return result.stdout.trim();
  }
  function save(status, details) {
    const record = { action, status, ...details, steps, log: path.basename(log), date: new Date().toISOString(), ms: Date.now() - started };
    fs.writeFileSync(path.join(folder, action + '.json'), JSON.stringify(record, null, 2) + '\n');
    console.log(action, status, steps.length + ' steps', Math.ceil(record.ms/1000) + 's', '·', path.relative(root, log));
  }
  return { run, save };
}

async function main(argv) {
  const [action, ...args] = argv;
  const { values: opt } = parseArgs({args, options:{
    apply:{type:'boolean'}, confirm:{type:'string'}, sha:{type:'string'}, page:{type:'string'},
    mode:{type:'string'}, task:{type:'string'}, next:{type:'string'}, risk:{type:'string'}
  }});
  const allowed = {prepare:['apply','mode'],validate:['mode'],publish:['confirm','mode'],watch:['sha'],verify:['sha','page'],handoff:['task','next','risk','mode']};
  if (!Object.hasOwn(allowed, action) || Object.keys(opt).some(k => !allowed[action].includes(k))) throw Error('Unsupported release command or option');
  const folder = path.join(root, 'artifacts/release');
  const {run,save} = reporter(folder, action, independentGitEnvironment(root));
  const head = git(root,'rev-parse','HEAD');
  const sha = opt.sha ?? head;
  const base = git(root,'rev-parse','refs/remotes/origin/main');
  const tier = opt.mode ?? recommend(git(root,'diff','--cached','--name-only','--no-renames','-z',base).split('\0').filter(Boolean));
  if (!['simple','standard','complex'].includes(tier) || !/^[0-9a-f]{40}$/.test(sha)) throw Error('Expected a release mode and full SHA');
  const tree = git(root,'write-tree');
  const details = { sha, tree, base, tier };
  const finish = status => {
    save(status,details);
    try { handoff(root,folder,{ ...details,sha:head },{}); }
    catch (error) { console.warn('Handoff unavailable:',error.message); }
  };
  const remote = () => run('remote', 'git', ['ls-remote','--exit-code','https://github.com/'+repo+'.git','refs/heads/main'],root).split(/\s/)[0];
  const query = commit => JSON.parse(run('poll','gh',['run','list','--repo',repo,'--workflow',workflow,'--branch','main','--event','push','--commit',commit,
    '--limit','5','--json','databaseId,headSha,event,headBranch,status,conclusion,url'],root));
  try {
    if (action === 'handoff') return handoff(root,folder,details,opt);
    if (action !== 'verify' && action !== 'watch') console.log('Release mode:',tier);
    if (action === 'prepare' || action === 'validate') {
      const files = checkScope(root,base,tree,head);
      const info = inventory(root);
      console.log('Tree',tree.slice(0,12),'·',files.length,'release paths ·',info.pending.length,'unstaged/untracked ·',info.excluded,'local-only');
      fs.appendFileSync(path.join(folder,'scope.txt'), '\n' + tree + '\n' + files.join('\n') + '\n');
      withSnapshot(root,tree,dir=>{
        if (action === 'prepare') {
          details.outputs = prepare(root,base,dir,run,opt.apply);
        } else {
          details.audio = checkAudio(root,base,dir);
          const worker = fs.readFileSync(path.join(dir,'service-worker.js'));
          run('offline revision','node',['scripts/build_service_worker.js'],dir);
          if (!worker.equals(fs.readFileSync(path.join(dir,'service-worker.js')))) throw Error('Stale cache revision. Run release:prepare -- --apply and stage the outputs.');
          run('catalog','node',['scripts/build_vocabulary_review_catalog.js','--check'],dir);
          validate(dir, files,tier,run);
        }
      });
      if (details.outputs?.length) {
        process.exitCode = 2;
        return finish(opt.apply ? 'RESTAGE' : 'STALE');
      }
    } else {
      if (action === 'publish') {
        const validationPath = path.join(folder,'validate.json');
        const validation = fs.existsSync(validationPath) ? JSON.parse(fs.readFileSync(validationPath)) : null;
        publishGuard(root,opt.confirm,validation,tier);
        if (remote() !== base) throw Error('origin/main changed. Fetch and review before continuing.');
        query(head); // Verify gh access before starting an irreversible remote operation.
        run('push','git',['push','--no-follow-tags','origin',head + ':refs/heads/main'],root);
        console.log('Pushed',head);
      }
      checkRemote(remote,sha);
      const result = await watch(sha,query);
      details.workflow = result.url;
      checkJobs(JSON.parse(run('jobs','gh',['run','view',String(result.databaseId),'--repo',repo,'--json','headSha,conclusion,jobs'],root)),sha);
      checkRemote(remote,sha);
      if (action === 'verify') {
        const page = opt.page || 'index.html';
        if (!/^[a-zA-Z0-9_-]+\.html$/.test(page)) throw Error('Expected one site HTML filename');
        const summary = run('mobile','node',['scripts/release_mobile.js',sha,page,folder],root);
        console.log(summary.slice(-450));
        details.page = page;
        checkRemote(remote,sha);
      }
    }
    finish('PASS');
  } catch (error) {
    finish('FAIL');
    throw error;
  }
}
if (require.main === module) main(process.argv.slice(2)).catch(error=>{console.error(error.message);process.exitCode=1;});
module.exports = { checkJobs, checkRemote, prepare, applyOutputs, checkScope, checkAudio, suitesFor, publishGuard, watch, isPrivate, reporter };
