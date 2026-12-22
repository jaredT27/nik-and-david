// Browser regressions using disposable profiles and version-one checkpoints.
// Run against a local server. No network fixtures or writes to the host.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, webkit } = require('playwright');
const url = process.argv[2] || 'http://127.0.0.1:4173/';
const engine = process.env.BROWSER === 'webkit' ? webkit : chromium;
const sizes = [[1366,768],[1920,1080],[1280,800]];
const output = path.resolve(__dirname,'../output/regressions',engine.name());
const save = 'nik-david-save';

async function run(page, motion) {
  const errors = [];
  page.setDefaultTimeout(16000);
  page.on('pageerror',e => errors.push(e.message));
  page.on('response',r => {if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());});
  const click = s => page.locator(s).first().click();
  const see = s => page.locator(s).first().waitFor({state:'visible'});
  const snap = name => page.screenshot({path:path.join(output,motion+'-'+name+'.jpg'),quality:91});
  const read = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)),save);
  const press = k => page.keyboard.press(k);
  const resume = async checkpoint => {
    if (checkpoint) await page.reload(); // Let the outgoing game finish its pagehide autosave first.
    if (checkpoint) await page.evaluate(([key,value]) => localStorage.setItem(key,JSON.stringify(value)),[save,checkpoint]);
    await page.reload();
    await click('#continueButton');
    await see('#gameScreen');
    await page.locator('#caseTransition').waitFor({state:'hidden'});
  };
  const talk = async () => {
    await see('#dialogueBox');
    for (let i=0; i<24 && await page.isVisible('#dialogueBox'); i++) await click('#dialogueNext');
    assert.equal(await page.isVisible('#dialogueBox'),false);
  };
  const eachSize = async check => {
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height});
      // Keep the pointer in the sky. The playground extends to the edge
      // on letterboxed screens and legitimately changes the hover prompt.
      await page.mouse.move(width/2,Math.round(height*.08));
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await check(width);
    }
  };
  await page.goto(url);
  await click('#startButton');
  await see('[data-walk-scene=hq]');
  assert.equal(await page.getAttribute('.scene-lead','data-item-id'),'hotline');
  const fresh = await read();
  await resume({...fresh, phase:'case', activeCaseId:'daycare', muted:motion==='reduce'});
  await click('.npc-witness');
  await click('[data-inquiry=witness]');
  await see('#lunchCue');
  assert.equal(await page.locator('#lunchCue b').count(),8);
  assert.deepEqual((await read()).collected.daycare,[]);
  if (motion==='reduce') {
    assert.equal(await page.locator('#lunchTape').evaluate(t=>t.paused),true);
    assert.equal(await page.locator('#lunchCue .sounding').count(),0);
  } else {
    await page.waitForFunction(()=>document.querySelector('#lunchTape').currentTime>1.65);
    await see('#lunchCue div:nth-of-type(2) .sounding');
  }
  await snap('listen');
  await click('[data-inquiry=replay]');
  if (motion!=='reduce') {
    await page.waitForFunction(()=>!document.querySelector('#lunchTape').paused);
    await page.evaluate(()=>toggleMute());
    assert.equal(await page.locator('#lunchTape').evaluate(t=>t.paused),true);
    await page.evaluate(()=>toggleMute());
    await click('[data-inquiry=replay]');
  }
  await click('#dialogueNext');
  assert.equal(await page.locator('#lunchTape').evaluate(t=>t.paused),true);
  assert.match(await page.getAttribute('#dialogueText','data-line'),/hiccups/);
  await page.waitForFunction(()=>!state.dialogue.typing);
  await click('#dialogueNext');
  await click('[data-inquiry=juice]');
  assert.match(await page.getAttribute('#dialogueText','data-line'),/pink slip/);
  await talk();
  await click('.npc-owner');
  await click('[data-inquiry=challenge]');
  await click('[data-inquiry=bluff]');
  await see('[data-inquiry=bluff-driver]');
  await page.waitForFunction(()=>!state.dialogue.typing);
  await page.locator('#dialogueNext').focus();
  await press('Space');
  assert.equal((await read()).inquiry.daycare.route,undefined);
  await click('.npc-owner');
  await click('[data-inquiry=challenge]');
  await click('[data-inquiry=bluff]');
  await click('[data-inquiry=bluff-driver]');
  await talk();
  const signed = await read();
  assert.equal(signed.inquiry.daycare.route,'bluff');
  await resume();
  await see('.signed-copy.scene-lead');
  const clear = async () => {
    const actual = await page.evaluate(()=>{
      const npc = document.querySelector('.npc-owner');
      const r = npc.getBoundingClientRect();
      const x = r.x + r.width/2;
      return {
        hit:document.elementFromPoint(x,r.y+r.height*.32)?.closest('button')===npc,
        gap:Math.min(...Array.from(document.querySelectorAll('.scene-actor'),a=>Math.abs(parseFloat(a.style.left)-parseFloat(npc.style.left))))
      };
    });
    assert.ok(actual.hit && actual.gap >= 11,JSON.stringify(actual));
  };
  await eachSize(async width=>{
    await clear();
    assert.match(await page.getAttribute('#walkStatus','data-idle-message'),/signed receipt/);
    await page.locator('.signed-copy').focus();
    await page.waitForFunction(()=>document.querySelector('#walkStatus').innerText.includes('signed receipt'));
    await snap('signed-'+width);
    await page.locator('.npc-owner').focus();
    assert.equal(await page.evaluate(()=>document.activeElement.matches('.npc-owner')),true);
    await page.locator('.npc-owner').blur();
  });
  await click('.signed-copy');
  await talk();
  // Filing briefly rebuilds the scene once the inventory animation ends.
  await page.waitForFunction(()=>state.justFiledId===null);
  await see('[data-item-id=signin].scene-lead span');
  await eachSize(async width=>{
    const label = await page.locator('[data-item-id=signin] span').boundingBox();
    const door = await page.locator('#excursionDoor').boundingBox();
    assert.ok(label.x+label.width <= door.x,JSON.stringify({label,door}));
    await snap('sheet-'+width);
  });
  await resume({...signed,detective:true});
  assert.equal(await page.locator('.scene-lead').count(),0);
  await clear();
  await resume({...signed,inquiry:{},firstCase:{agent:'david',inspected:true,distracted:true,ink:['item']}});
  assert.deepEqual((await read()).firstCase.ink,['item']);
  await clear();
  console.log(motion,'interview, audio, bluff, Continue, partial scan and spacing passed');

  const complete = await page.evaluate(()=>{
    const data = serializeSave();
    data.phase = 'complete';
    data.detective = false;
    data.activeCaseId = null;
    data.completedCases = CASES.map(f=>f.id);
    for (const f of CASES) {
      data.collected[f.id] = f.evidence.map(e=>e.id);
      data.interviews[f.id] = {owner:true,witness:true};
    }
    data.finaleFound = FINALE.evidence.map(e=>e.id);
    for (const f of [...CASES,FINALE]) data.observations[f.id] = f.gags.map(g=>g.id);
    data.observations.hq = HQ_GAGS.map(g=>g.id);
    data.deductions = Deductions.stories.map(s=>s.id);
    return data;
  });
  // A known signature alone does not prove the player restored the ink.
  const hq = {...complete,phase:'hq',inquiry:{daycare:signed.inquiry.daycare,
    charity:{tip:true,route:'bluff',labFirst:true}},deductions:['roll']};
  await resume(hq);
  await see('[data-pin-case=daycare]');
  assert.equal(await page.locator('.case-pin').count(),3);
  assert.match(await page.getAttribute('[data-pin-case=daycare]','aria-label'),/Signed.*Local pen/);
  assert.doesNotMatch(await page.getAttribute('[data-pin-case=daycare]','aria-label'),/UV/);
  assert.match(await page.getAttribute('[data-pin-case=charity]','aria-label'),/Matched \+ Signed/);
  await page.locator('[data-pin-case=daycare]').hover();
  await snap('pins');
  await click('[data-pin-case=daycare]');
  await see('#boardOverlay');
  assert.equal(await page.getAttribute('#boardTrail [aria-pressed=true]','data-index'),'0');
  await press('Escape');
  await click('#wireButton');
  await click('[data-connect=receipts]');
  await press('Escape');
  await resume();
  await click('#wireButton');
  const verifyCable = async () => {
    const errors = await page.evaluate(()=>{
      const cy = el => {const r=el.getBoundingClientRect();return r.y+r.height/2;};
      const plugs = document.querySelectorAll('.wire-cord circle');
      return [...document.querySelectorAll('.wire-file')].map((col,i)=>{
        const card = col.querySelector('[aria-pressed=true],.wire-proof');
        const bottom = document.querySelector('.wire-cord').getBoundingClientRect().bottom;
        return Math.abs(cy(plugs[i])-(card?cy(card):bottom-10));
      });
    });
    assert.equal(errors.length,2);
    assert.ok(errors.every(delta=>delta<=3),'plug error '+errors);
  };
  await verifyCable();
  for (const [i,ids] of [
    ['kennels','toys','food','signin','boat','receipts'],
    ['note','medicare','attendance','signin'],
    ['boat','secret-lair','ledger','master-ledger']
  ].entries()) {
    if (i) await click('[data-reel="'+i+'"]');
    for (const id of ids) {
      await page.locator('[data-connect="'+id+'"]').focus();
      await press('Enter');
      await verifyCable();
      if (id===ids[1]) await eachSize(verifyCable);
    }
    assert.equal(await page.locator('.wire-proof').count(),2);
  }
  await click('[data-endings]');
  await click('[data-skip-trace]');
  await see('[data-byline]');
  await press('Escape');
  complete.wire = (await read()).wire;
  console.log(motion,'HQ records, three cords, loose plug, resize, keyboard and skip passed');

  // Each tower circuit must show only the documents already filed.
  await resume({...hq,phase:'finale',finaleFound:['master-ledger','secret-lair']});
  await click('#agentDavid');
  await click('#scannerButton');
  await click('[data-item-id=money-monitor]');
  await see('#fieldPuzzle');
  for (const dial of [0,3,2,2,2,5,6,8,8]) {
    await click('[data-relay="'+dial+'"]');
    const lit = await page.locator('.feed.connected').count();
    assert.equal(await page.locator('.feed .exhibit:visible').count(),lit);
  }
  assert.equal(await page.locator('.feed.connected').count(),3);
  await snap('tower');
  const short = structuredClone(complete);
  short.observations.hq.pop();
  await resume(short);
  await see('#printReport');
  assert.match(await page.innerText('#pressStats'),/14\/15/);
  assert.equal(await page.isVisible('#pressAward'),false);
  await resume(complete);
  await see('#printReport');
  for (const choice of [0,1,2]) {
    if (choice) {
      await click('#lateEdition');
      if (choice===1) await click('[data-skip-trace]');
      await click('[data-byline="'+choice+'"]');
      await press('Escape');
    }
    assert.match(await page.innerText('#modalTitle'),[/Fraud Exposed/i,/Quiet Tip/i,/Copier/i][choice]);
    assert.match(await page.innerText('#pressStats'),/15\/15/);
    assert.equal((await page.innerText('#pressReport')).match(/Special commendation/g)?.length,1);
    assert.match(await page.innerText('#pressDetail'),/submarine/);
    assert.equal(await page.isVisible('#takeDive'),true);
    await snap('paper-'+choice);
  }
  await page.emulateMedia({media:'print'});
  assert.equal(await page.locator('.city-stories>div:visible').count(),9);
  assert.ok(await page.isVisible('#pressAward') && await page.isVisible('#pressDetail'));
  if (engine===chromium) await page.pdf({path:path.join(output,motion+'.pdf'),format:'Letter',printBackground:true});
  await page.emulateMedia({media:'screen'});
  await click('#modalButton');
  await page.evaluate(([key,progress])=>localStorage.setItem(key,JSON.stringify(progress)),[save,signed]);
  await page.reload();
  await click('#creditsButton');
  await click('#pastEdition');
  await see('#pressAward');
  assert.match(await page.innerText('#modalTitle'),/Copier/i);
  await click('#modalButton');
  assert.deepEqual(await read(),signed);
  assert.deepEqual(errors,[]);
  console.log(motion,'14/15, 15/15, both bylines, eight scoops plus ad, print and archive passed');
}

(async()=>{
  const browser = await engine.launch(process.env.CHANNEL?{channel:process.env.CHANNEL}:{});
  try {
    for (const motion of process.env.MOTION==='both' ? ['reduce','no-preference'] : [process.env.MOTION?'no-preference':'reduce']) {
      const page = await browser.newPage({viewport:{width:1366,height:768},reducedMotion:motion});
      try {await run(page,motion);}
      catch(error) {
        await page.screenshot({path:path.join(output,motion+'-failure.jpg')});
        throw error;
      } finally {await page.close();}
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
