'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { command, withSnapshot } = require('./materials_git_gate');
const { handoff, inventory } = require('./release_handoff');
const { checkJobs, checkRemote, checkScope, checkAudio, prepare, applyOutputs, suitesFor, publishGuard, watch } = require('./release_pipeline');
const { checkManifest } = require('./release_mobile');

function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(),'malti-pipeline-'));
  t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}));
  const git=(...args)=>command('git',args,cwd).toString().trim();
  const write=(file,content='test\n')=>{
    fs.mkdirSync(path.dirname(path.join(cwd,file)),{recursive:true});
    fs.writeFileSync(path.join(cwd,file),content);
  };
  git('init','-b','main');
  git('config','user.name','Local test');
  git('config','user.email','fixture@example.invalid');
  git('config','commit.gpgsign','false');
  git('config','core.autocrlf','false');
  git('config','core.hooksPath',path.join(cwd,'empty-hooks'));
  git('remote','add','origin','https://github.com/javaquasar/malti-notes.git');
  write('assets/audio/word.mp3');
  write('service-worker.js','"./assets/audio/word.mp3"\n');
  for(const name of ['vocabulary_review_catalog','comprehensive_test_bank','teaching_depth_report','search-index','word_pronunciation']) write('assets/data/'+name+'.json');
  git('add','--','assets','service-worker.js');
  git('commit','-m','base');
  const base=git('rev-parse','HEAD');
  git('update-ref','refs/remotes/origin/main',base);
  write('page.html');
  git('add','--','page.html');
  const tree=git('write-tree');
  return {cwd,base,tree,git,write};
}

test('snapshot omits private files, regenerates dependent outputs in order and leaves index alone',t=>{
  const {cwd,base,tree,git,write}=fixture(t);
  write('assets/audio/grace/private.mp3');
  write('artifacts/study-session/report.json');
  write('assets/data/word_pronunciation.json','private');
  assert.deepEqual(checkScope(cwd,base,tree,base),['page.html']);
  const calls=[];
  withSnapshot(cwd,tree,dir=>{
    assert(!fs.existsSync(path.join(dir,'assets/audio/grace/private.mp3')));
    assert.equal(fs.readFileSync(path.join(dir,'assets/data/word_pronunciation.json'),'utf8'),'test\n');
    const build = name=>{
      calls.push(name);
      if(name==='build_search_index') fs.writeFileSync(path.join(dir,'assets/data/search-index.json'),'new');
    };
    assert.deepEqual(prepare(cwd,base,dir,build,false),['assets/data/search-index.json']);
    assert.deepEqual(calls,['build_vocabulary_review_catalog','build_comprehensive_test_bank','build_teaching_depth_report','build_search_index','build_service_worker']);
    assert.equal(fs.readFileSync(path.join(cwd,'assets/data/search-index.json'),'utf8'),'test\n');
    applyOutputs(cwd,dir,['assets/data/search-index.json']);
    assert.throws(()=>applyOutputs(cwd,dir,['assets/data/search-index.json']),/Preserve/);
    assert.throws(()=>applyOutputs(cwd,dir,['page.html']),/Unexpected/);
    fs.appendFileSync(path.join(dir,'service-worker.js'),'"./assets/audio/extra.mp3"\n');
    assert.throws(()=>checkAudio(cwd,base,dir),/audio differs/);
  },false);
  assert.equal(git('write-tree'),tree);
  assert.equal(inventory(cwd).excluded,3);
});

test('rejects staged private files and intermediate private commits even after deletion',t=>{
  const {cwd,base,git,write}=fixture(t);
  write('assets/audio/private.mp3');
  git('add','--','assets/audio/private.mp3');
  assert.throws(()=>checkScope(cwd,base,git('write-tree'),base),/Local-only/);
  git('commit','-m','intermediate');
  git('rm','assets/audio/private.mp3');
  git('commit','-m','later');
  assert.throws(()=>checkScope(cwd,base,git('write-tree'),git('rev-parse','HEAD')),/Local-only/);
});

test('publish guard pins approval, branch, exact validated tree, mode, base and single destination',t=>{
  const {cwd,base,tree,git,write}=fixture(t);
  git('commit','-m','page');
  const head=git('rev-parse','HEAD');
  const receipt={status:'PASS',tree,base,tier:'standard'};
  const guard=(sha=head,data=receipt)=>publishGuard(cwd,sha,data,'standard');
  assert.deepEqual(guard(),{head,base});
  assert.throws(()=>guard('yes'),/confirm/);
  for(const change of [{tree:base},{status:'FAIL'},{tier:'simple'},{base:head}]) assert.throws(()=>guard(head,{...receipt,...change}),/Validate/);
  write('more.html');git('add','--','more.html');
  assert.throws(()=>guard(),/Validate/);
  git('config','remote.origin.mirror','true');
  assert.throws(()=>guard(),/Mirror/);
  git('config','remote.origin.mirror','false');
  git('remote','set-url','--add','--push','origin','https://example.invalid/elsewhere');
  assert.throws(()=>guard(),/destination/);
});

test('watch ignores a different push, retries transient errors and stops on failure or timeout',async()=>{
  const ok={headSha:'sha',headBranch:'main',event:'push',status:'completed',conclusion:'success',url:'test'};
  const runs=[[{...ok,headSha:'other'}],[{...ok,event:'pull_request'}],[{...ok,status:'in_progress'}],[ok]];
  const pause=async()=>{};
  let first=true;
  const result=await watch('sha',()=>{if(first){first=false;throw Error('offline')}return runs.shift()},pause);
  assert.equal(result,ok);
  await assert.rejects(watch('sha',()=>[{...ok,conclusion:'failure'}],pause),/failure/);
  await assert.rejects(watch('sha',()=>[],pause,0),/timeout/);
  assert.throws(()=>checkRemote(()=>'newer','sha'),/Remote/);
});

test('checks successful required jobs, WASM and release identity',()=>{
  const jobs=['quality','functional (course)','visual (0)','build','deploy'].map(name=>({name,conclusion:'success',steps:[]}));
  const run={jobs,headSha:'sha',conclusion:'success'};
  assert.throws(()=>checkJobs(run,'sha'),/WASM/);
  jobs[3].steps.push({name:'Build Rust WASM bundle',conclusion:'success'});
  checkJobs(run,'sha');
  jobs[4].conclusion='skipped';
  assert.throws(()=>checkJobs(run,'sha'),/Incomplete/);
  const manifest={revision:'1234567890abcdef',integrity:{'service-worker.js':'test'}};
  assert.throws(()=>checkManifest(manifest,'sha',false),/commit/);
  assert.throws(()=>checkManifest({...manifest,commit:'other'},'sha',true),/commit/);
  checkManifest({...manifest,commit:'sha'},'sha',false);
});

test('compact handoff omits private names, retains notes and marks a different mode as stale',t=>{
  const {cwd,base,tree,write}=fixture(t);
  write('artifacts/study-session/private-note.json');
  write('artifacts/release/validate.json',JSON.stringify({tree,base,status:'PASS',tier:'simple'}));
  const folder=path.join(cwd,'artifacts/release');
  const state={sha:base,tree,base,tier:'complex'};
  handoff(cwd,folder,state,{task:'Review lessons',next:'Check the index'});
  handoff(cwd,folder,state,{});
  const md=fs.readFileSync(path.join(folder,'handoff.md'),'utf8');
  assert.match(md,/different scope/);
  assert.match(md,/Check the index/);
  assert.doesNotMatch(md,/private-note/);
  assert(md.length<2200);
});
