// Run with NODE_PATH set to Playwright. Defaults to a clean reduced-motion
// Chrome game. Set MOTION=1 or BROWSER=webkit for the other walkthroughs.
const {chromium,webkit}=require('playwright');
const path=require('node:path');
const assert=require('node:assert/strict');
const engine=process.env.BROWSER==='webkit'?webkit:chromium;
const normal=process.env.MOTION==='1', hard=process.env.HARD==='1';
const tracks=[
  ['daycare','receipts','empty-photo','gag-juice','signin','toys','note'],
  ['charity','ledger','food','gag-squeak','kennels','stock-dogs','boat'],
  ['seniors','attendance','medicare','gag-bingo','meal-trays','kitchen','bingo-banner']
];
const url=process.argv[2]||'http://127.0.0.1:4173/';
const mode=[engine.name(),normal?'normal':'reduced',hard?'detective':'classic',process.env.CASE_VARIANT||'mix'].join('-');
const out=path.resolve(__dirname,'../output/cases',mode);
async function play(page) {
  const errors=[];
  page.on('pageerror',err=>{errors.push(err.message);console.error(err);});
  page.on('response',r=>{if(r.status()>=400) errors.push(r.status()+' '+r.url());});
  const click=selector=>page.locator(selector).first().click();
  const is=selector=>page.isVisible(selector);
  const inspect=id=>click('[data-item-id="'+id+'"]');
  const action=id=>click('[data-inquiry="'+id+'"]');
  const visible=selector=>page.locator(selector).first().waitFor({state:'visible'});
  const capture=async name=>{
    if(normal && await is('#dialogueBox')) {
      await page.waitForFunction(()=>!document.getElementById('dialogueBox').classList.contains('voiced'));
    }
    await page.screenshot({path:path.join(out,name+'.jpg'),quality:89});
  };
  const data=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('nik-david-save')));
  const scene=id=>visible('[data-walk-scene="'+id+'"]');
  async function reload(id) {
    await page.reload();
    await click('#continueButton');
    await scene(id);
    await page.locator('#caseTransition').waitFor({state:'hidden'});
  }
  async function talk() {
    await visible('#dialogueBox');
    for(let n=0; n<40; n++) {
      if (!await is('#dialogueBox')) return;
      await click('#dialogueNext');
    }
    assert.fail('Unfinished conversation');
  }
  async function walk(id) {await inspect(id);await talk();}
  async function enter(id) {
    await walk('hotline');await scene(id);
    await page.locator('#caseTransition').waitFor({state:'hidden'});
    if(await is('#dialogueBox')) await talk();
    await click('#agentNik');
  }
  async function owner() {
    await click('.npc-owner');
    await action('challenge');
    await visible('#dialogueBox');
  }
  async function exhibit(id) {
    await click('#inventoryTrack [data-evidence-id="'+id+'"]');
    await click('.npc-owner');
    await talk();
  }
  async function cite(id,first) {
    await click('#adventureConfront');
    await visible('#confrontClaim');
    if (id!=='seniors') {
      assert.equal(await is('#citeStatement'),false);
      await click('#confrontChoices [data-evidence-id="'+first+'"]');
      await click('#confrontChoices .primary-button');
    }
    await visible('#citeStatement');
    await click('#pressWitness');
    assert.equal(await is('#citeStatement'),false);
    await click('#pressWitness');
    await capture(id+'-challenge');
    await click('#citeStatement');
    await visible('.signed-statement');
    assert.equal(await is('.tape-stop'),id==='daycare');
    await capture(id+'-cited');
    await click('#confrontChoices .primary-button');
    if(id==='seniors') {
      assert.equal(await is('#citeStatement'),false);
      await click('#confrontChoices [data-evidence-id="kitchen"]');
      await click('#confrontChoices .primary-button');
    }
    await talk();
    await click('#modalButton');
    await click('#cinemaSkip');
    await scene('hq');
  }
  page.setDefaultTimeout(30000);
  try {
    await page.goto(url);
    if(hard) await click('#caseMode');
    await click('#startButton');
    await scene('hq');
    assert.equal(await is('#hintButton'),!hard);
    assert.equal(await is('#revealObjects'),!hard);
    for (const [index,[id,paper,proof,prop,backup,...others]] of tracks.entries()) {
      const route=process.env.CASE_VARIANT||['proof','bluff','exposed'][index];
      await enter(id);
      await click('.npc-witness');
      await visible('[data-inquiry="witness"]');
      await capture(id+'-witness');
      await action('witness');
      await talk();
      assert.equal((await data()).inquiry[id].tip,true);
      await click('#boardButton');await visible('.inquiry-note');
      await capture(id+'-board');await page.keyboard.press('Escape');
      await owner();await capture(id+'-alibi');
      await action('red');await talk();
      assert.equal((await data()).inquiry[id].red,true);
      await owner();
      assert.equal(await is('[data-inquiry="red"]'),false);
      if(route!=='proof') {
        await action('bluff');
        await capture(id+'-bluff');
        await action(route==='bluff'?'bluff-driver':'bluff-decoy');
        await talk();
      } else await talk();
      if(route==='exposed') {
        await reload(id);await owner();
        assert.equal(await is('[data-inquiry="bluff"]'),false);
        await talk();
      }
      if(route!=='bluff'){
        await walk(proof);
        await exhibit(proof);
        assert.ok(!(await data()).inquiry[id].route);
        await inspect(prop);
        if (id==='charity') await visible('.bark-caption');
        if (id==='seniors') await visible('.dust-ring');
        await talk();
        if(route==='exposed') {
          await exhibit(proof);
          assert.ok(!(await data()).inquiry[id].route);
          await walk(backup);
          await owner();await capture(id+'-proof');
          await action(proof);await talk();
        } else await exhibit(proof);
      }
      const saved=await data();
      assert.equal(saved.inquiry[id].route,route==='bluff'?'bluff':'proof');
      assert.equal(saved.collected[id].includes(paper),false);
      await reload(id);
      await visible('.signed-copy');
      await capture(id+'-released');
      if(!hard) {
        await click('#hintButton');
        await visible('#dialogueBox');
        assert.match(await page.locator('#dialogueText').getAttribute('data-line'),/signed/);
        await talk();
      }
      await click('#agentDavid');
      assert.equal(await is('#scannerButton'),false);
      await click('#agentNik');
      await walk(paper);
      for (const item of [proof,backup,...others]) if(!(await data()).collected[id].includes(item)) await walk(item);
      assert.equal((await data()).collected[id].length,5);
      await cite(id,['signin','stock-dogs','attendance'][index]);
      console.log(mode,id,route,'closed');
    }
    await enter('finale');
    const saved=await data();
    assert.equal(Object.values(saved.collected).flat().length,15);
    assert.equal(saved.completedCases.length,3);
    assert.deepEqual(errors,[]);
  } catch(error) {
    await capture('failure');
    console.error(await page.locator('body').innerText());
    throw error;
  }
}
(async()=>{
  const browser=await engine.launch(engine===chromium ? {channel:'chrome'} : (process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}));
  try {
    const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:normal?'no-preference':'reduce'});
    await play(page);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
