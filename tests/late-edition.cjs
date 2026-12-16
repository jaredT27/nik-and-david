// Checkpoint fixtures set up the switchboard after the main playthrough has
// checked the original four cases. All interactions here use visible controls.
const {chromium, webkit} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const engine = process.env.BROWSER==='webkit' ? webkit : chromium;
const out = path.join(__dirname, '../output/adventure',process.env.SHOTS||engine.name());
const url = process.argv[2] || 'http://127.0.0.1:4173/';
async function play(page) {
  page.setDefaultTimeout(35000);
  const errors = [];
  page.on('pageerror',e=>{console.log(e.message);errors.push(e.message);});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  const click = s=>page.locator(s).first().click();
  const snap = name=>page.screenshot({path:path.join(out,name+'.jpg'),quality:93});
  const visible = s=>page.locator(s).first().waitFor({state:'visible'});
  const press = k=>page.keyboard.press(k);
  const data = key=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const plug = k=>click('[data-connect="'+k+'"]');
  const room = k=>click('[data-ex="'+k+'"]');
  const visit = k=>click('[data-visit-sea="'+k+'"]');
  const save = 'nik-david-save';
  await page.goto(url);
  await page.waitForLoadState('networkidle');
  await snap('title');
  await click('#caseMode');
  await click('#startButton');
  await visible('[data-walk-scene=hq]');
  assert.equal(await page.isVisible('#hintButton'),false);
  await press('h');
  assert.equal(await page.isVisible('#fieldLens'),false);
  await click('#excursionDoor');
  await room('can');
  await press('Escape');
  await page.reload();
  await click('#continueButton');
  await visible('[data-walk-scene=hq]');
  assert.equal((await data(save)).detective,true);
  await click('#excursionDoor');
  for(const k of ['switch','crank','crank','crank','print']) await room(k);
  await visible('#exPrize');
  await click('#excursionBack');
  await press('l');
  await click('[data-tab=map]');
  assert.equal(await page.isEnabled('[data-visit=hq]'),true);
  assert.equal(await page.isEnabled('[data-visit=charity]'),false);
  await click('[data-tab=kit]');
  await click('[data-suit]');
  await snap('locker');
  await press('Escape');
  await page.evaluate(()=>Life.wardrobe());
  await snap('uniform');
  assert.equal(await page.evaluate(()=>document.body.classList.contains('undercover')),true);
  await page.evaluate(()=>{
    for(const file of CASES) {
      state.collected[file.id]=new Set(file.evidence.map(e=>e.id));
      state.completedCases.add(file.id);
    }
    state.nextCaseIndex=3;
    loadFinale(false);
  });
  await click('#wireButton');
  await plug('receipts');
  await press('Escape');
  await page.reload();
  await click('#continueButton');
  await click('#wireButton');
  assert.equal(await page.getAttribute('[data-connect=receipts]','aria-pressed'),'true');
  await plug('kennels');
  await snap('wire');
  await plug('boat');
  await snap('connect');
  await click('[data-reel="1"]');
  await plug('attendance');
  await plug('signin');
  await click('[data-reel="2"]');
  await plug('ledger');
  assert.equal(await page.isEnabled('[data-endings]'),false);
  await press('Escape');
  await page.evaluate(()=>{
    state.finaleFound = new Set(FINALE.evidence.map(e=>e.id));
    state.phase='complete';
    saveGame();
  });
  await page.reload();
  await click('#continueButton');
  await visible('#printReport');
  await click('#lateEdition');
  await plug('master-ledger');
  await click('[data-endings]');
  await click('[data-byline="1"]');
  await snap('twist');
  await click('[data-hang]');
  assert.match(await page.innerText('#modalTitle'),/Quiet Tip/i);
  await click('#lateEdition');
  await click('[data-byline="2"]');
  await press('Escape');
  assert.match(await page.innerText('#modalTitle'),/Copier/i);
  await snap('paper');
  await click('#lateEdition');
  await click('[data-tab=map]');
  await page.mouse.move(1,1);
  await snap('map');
  for (const key of ['owl','ferry','moon']) {
    const control='[data-harbor='+key+']';
    await click(control);
    assert.equal(await page.getAttribute(control,'aria-pressed'),'true');
  }
  await click('[data-harbor=parcel]');
  await snap('letter');
  await click('[data-harbor=owl]');
  assert.ok((await data('nick-david-newsroom-v1')).badges.includes('mail'));
  await click('[data-visit=charity]');
  await visible('#excursionOverlay');
  for(const k of ['extra','bottle','bottle','right','right','winch','winch']) await room(k);
  await visible('#exPrize');
  await snap('marina');
  await press('Escape');
  assert.ok((await data('nick-david-newsroom-v1')).trophies.includes('charity'));
  await click('#takeDive');
  await snap('dive');
  await visit('bottle');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('nick-david-liquid-assets')).read);
  await click('[data-ping]');
  await snap('signals');
  const signals = await page.evaluate(()=>[...document.querySelectorAll('.dive-mark')].sort((a,b)=>+a.textContent-+b.textContent).map(el=>el.id.slice(5)));
  await visit(signals[0]);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('nick-david-liquid-assets')).step===1);
  await press('Escape');
  await click('#modalButton');
  await page.reload();
  await snap('replay');
  await click('#returnDive');
  for(let i=1;i<3;i++) {
    await visit(signals[i]);
    await page.waitForFunction(i=>JSON.parse(localStorage.getItem('nick-david-liquid-assets')).step===i+1,i);
  }
  await visit('fish');
  await click('[data-decide=donate]');
  await snap('class');
  assert.ok((await data('nick-david-newsroom-v1')).badges.includes('deep'));
  await click('[data-again]');
  await click('[data-surface]');
  assert.equal(await data(save),null);
  await click('#startButton');
  await visible('[data-walk-scene=hq]');
  await press('b');
  await click('#saveAndExit');
  const inProgress = await data(save);
  await click('#creditsButton');
  await click('#pastEdition');
  assert.match(await page.innerText('#modalTitle'),/Copier/i);
  await click('#modalButton');
  assert.deepEqual(await data(save),inProgress);
  await visible('#continueButton');
  assert.deepEqual(errors,[]);
  console.log('Passed',engine.name(),'detective, outfits, saved plugs, both editions, room revisit, bonus, replay');
}
(async()=>{
  const browser=await engine.launch(engine===chromium ? {channel:'chrome'} : (process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}));
  try {
    const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:process.env.MOTION?'no-preference':'reduce'});
    try { await play(page); } catch (e) {await page.screenshot({path:path.join(out,'failure.jpg')});throw e;}
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
