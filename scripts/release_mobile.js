'use strict';

const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { chromium, devices } = require('playwright');
const { command } = require('./materials_git_gate');
const { rewriteResources } = require('./build_release');

const site = 'https://javaquasar.github.io/malti-notes/';
const source = (sha, file) => command('git', ['show', sha + ':' + file], path.resolve(__dirname, '..')).toString('utf8');
const digest = data => createHash('sha256').update(data).digest('hex');
const audio = text => (text.match(/\/audio\/[^"\r\n]+/g) || []).sort();

function checkManifest(manifest, sha, legacy) {
  assert.match(manifest.revision, /^[0-9a-f]{16}$/);
  if (!legacy || manifest.commit !== undefined) assert.equal(manifest.commit, sha, 'Pages commit mismatch');
  assert(manifest.integrity && manifest.integrity['service-worker.js'], 'Missing worker digest');
}

async function checkFiles(page, sha, file) {
  const request = async resource => {
    const response = await page.request.get(site + resource, {timeout:30000, headers:{'Cache-Control':'no-cache'}});
    assert.equal(response.status(),200,resource);
    return response.body();
  };
  const manifest = JSON.parse(await request('release.json'));
  // Releases built before the commit marker can prove page identity only.
  const legacy = !source(sha, 'scripts/build_release.js').includes('process.env.GITHUB_SHA');
  checkManifest(manifest,sha,legacy);
  const {revision,integrity} = manifest;
  const bytes = async resource => {
    const data = await request(resource);
    assert.equal(digest(data),integrity[resource],resource + ' differs from the release inventory');
    return data;
  };
  const published = await bytes(file);
  assert.equal(digest(published),digest(rewriteResources(source(sha,file).replace(/\r\n/g,'\n'),revision)), 'HTML does not match Git');
  const worker = await bytes('service-worker.js');
  const expectedAudio = audio(source(sha,'service-worker.js'));
  assert(expectedAudio.length > 0);
  assert.deepEqual(audio(worker.toString()),expectedAudio,'Published audio inventory differs from Git');
  const wasm = await bytes('assets/' + revision + '/wasm/malti_notes_wasm_bg.wasm');
  assert(WebAssembly.validate(wasm), 'Invalid WASM module');
  console.log('Pages',revision,legacy ? 'legacy (HTML match, no commit marker)' : 'commit matched',
    '| WASM valid | audio paths',expectedAudio.length);
  return revision;
}

async function checkLaw(page,sha) {
  const q = s => page.locator(s);
  const items = JSON.parse(source(sha,'assets/data/il_ligi_exercises.json')).sets[0].items;
  assert.equal(items.length,10);
  await q('[data-law-group] figure').first().waitFor();
  await q('#station [data-bank-item]').first().waitFor({state:'attached'});
  assert.equal(await q('[data-law-group] figure').count(),38);
  assert.equal(await q('#station [data-bank-item]').count(),8);
  assert.equal(await q('#report [data-bank-item]').count(),5);
  const word = q('[data-law-group] [data-review-id]').first();
  const writing = q('#opinion [data-review-id]');
  await word.tap();
  await q('#opinion summary').tap();
  await writing.tap();
  const draft = q('#opinion textarea');
  const answer = "Naqbel ma' din ir-regola.";
  await draft.fill(answer);
  await page.getByText('Show model answer',{exact:true}).tap();
  await page.getByText('Confident',{exact:true}).tap();
  await page.reload({waitUntil:'networkidle'});
  await draft.waitFor({state:'attached'});
  assert.equal(await draft.inputValue(),answer);
  assert.equal(await page.getByText('Confident',{exact:true}).getAttribute('aria-pressed'),'true');
  for (const bookmark of [word,writing]) assert.equal(await bookmark.getAttribute('aria-label'),'Remove from review');
  await Promise.all([page.waitForURL(/today\.html.*topic=il-ligi/),page.getByRole('link',{name:'Practise 10 questions'}).tap()]);

  const missed = items.find(item=>item.passage==='report');
  const queue = () => page.evaluate(()=>JSON.parse(localStorage.getItem('malti_topic_practice_v1')).studySession.helpQueue.length);
  async function step(item,wrong) {
    const card = q('[data-study-exercise] [data-exercise-item="'+item.id+'"]');
    await card.waitFor();
    assert(!(await q('[data-study-checked-answer]').isVisible()));
    assert.equal(await q('[data-study-law-text]').isVisible(),Boolean(item.passage));
    if(item.type==='matching') {
      for(const [i,pair] of item.pairs.entries()) await card.locator('select').nth(i).selectOption(pair.right);
    } else if(item.type==='fill-blank') await card.locator('[data-exercise-answer]').fill(item.answer);
    else {
      const values = await card.locator('input[type=radio]').evaluateAll(nodes=>nodes.map(el=>el.value));
      const i = values.findIndex(v=>wrong ? v!==item.answer : v===item.answer);
      assert(i>=0);
      await card.locator('.exercise-choice').nth(i).tap();
    }
    await page.getByRole('button',{name:'Check answers',exact:true}).tap();
    await q('[data-study-checked-en]').waitFor();
    assert.equal(await q('[data-study-checked-en]').innerText(),item.answerTranslation);
    const feedback = await card.locator('.exercise-feedback').innerText();
    assert(feedback.includes(item.explanation) && feedback.startsWith(wrong?'Not yet.':'Correct.'),item.id);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await q('[data-study-next]').tap();
  }
  await q('[data-study-start]').tap();
  for(const item of items) await step(item,item===missed);
  await q('[data-study-finish]').waitFor();
  assert.equal(await queue(),1);
  await page.reload({waitUntil:'networkidle'});
  await q('[data-study-start]').tap();
  await step(missed,false);
  await q('[data-study-finish]').waitFor();
  assert.equal(await queue(),0);
  console.log('Il-Liġi: 38 cards, bookmarks, draft, 10 answers, translations, repeat after reload PASS');
}

async function verify(sha,file,folder) {
  assert.match(sha,/^[a-f0-9]{40}$/);
  assert.match(file,/^[\w-]+\.html$/);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({...devices['Pixel 5'],viewport:{width:390,height:844},deviceScaleFactor:1});
    const errors = [];
    page.on('pageerror', e=>errors.push(e.message));
    page.on('response', r=>{if(r.status()>=400 && r.url().startsWith(site)) errors.push(r.status()+' '+r.url())});
    page.setDefaultTimeout(20000);
    const revision = await checkFiles(page,sha,file);
    const response = await page.goto(site+file,{waitUntil:'networkidle',timeout:60000});
    assert(response.ok() && page.url()===site+file);
    assert((await page.title()).trim());
    assert(await page.locator('body').isVisible());
    assert(await page.locator('[src*="assets/'+revision+'/"]').count()>0);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.screenshot({path:path.join(folder,sha.slice(0,12)+'-'+file+'.png')});
    if(file==='il_ligi.html') await checkLaw(page,sha);
    assert.deepEqual(errors,[]);
    console.log(file,'Chromium 390x844 touch PASS');
  } finally { await browser.close(); }
}

if (require.main===module) verify(...process.argv.slice(2)).catch(error=>{console.error(error);process.exitCode=1;});
module.exports = {checkManifest};
