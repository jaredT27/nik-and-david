// Optional Playwright run in a clean browser profile. Every action goes through
// the game UI, including the partial-save round trip and the four verdicts.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, webkit } = require('playwright');

const url = process.argv[2] || 'http://127.0.0.1:4173/';
const engine = process.env.BROWSER === 'webkit' ? webkit : chromium;
const extended = process.env.EXTENDED === '1';
const normal = process.env.MOTION === '1';
const shots = path.resolve(__dirname, '../output/playwright',
  'case-' + engine.name() + (extended ? '-extended' : '') + (normal ? '-motion' : ''));
const extras = {
  daycare: {links:[['signin','note',1], ['toys','receipts',2]], answers:['toys','note']},
  charity: {links:[['stock-dogs','kennels',0], ['ledger','food',1]], answers:['kennels','ledger']},
  seniors: {links:[['medicare','kitchen',2], ['bingo-banner','attendance',0]], answers:['bingo-banner','meal-trays']},
  finale: {links:[['master-ledger','money-monitor',1], ['secret-lair','money-monitor',0]], answers:['money-monitor','secret-lair','master-ledger']}
};
const laterCases = [
  { id:'charity', clues:['stock-dogs','boat','kennels','food'], lab:'ledger',
    verdict:['stock-dogs','boat'], answer:1 },
  { id:'seniors', clues:['bingo-banner','meal-trays','medicare','kitchen'], lab:'attendance',
    verdict:['attendance','kitchen'], answer:0 },
  { id:'finale', clues:['master-ledger','secret-lair'], lab:'money-monitor',
    verdict:['master-ledger','money-monitor','secret-lair'], answer:2 }
];

async function play(page) {
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  page.setDefaultTimeout(18000);
  const click = selector => page.locator(selector).first().click();
  const visible = selector => page.locator(selector).first().waitFor({state:'visible'});
  const inspect = id => click('[data-item-id="' + id + '"]');
  const scene = id => visible('[data-walk-scene="' + id + '"]');
  const capture = async name => {
    assert.doesNotMatch(await page.locator('body').innerText(), /\bNik\b/i);
    await page.screenshot({path:path.join(shots, name+'.jpg'), quality:92});
  };
  async function talk() {
    await visible('#dialogueBox');
    // A new room can open its own dialogue immediately after the call.
    // Use one visibility check so we don't confuse the two exchanges.
    for (let n=0; n<=40; n++) {
      if (!await page.isVisible('#dialogueBox')) return;
      assert.ok(n<40, 'Dialogue did not finish');
      await click('#dialogueNext');
    }
  }
  async function hotline(id) {
    await inspect('hotline');
    await talk();
    await scene(id);
    await page.locator('#caseTransition').waitFor({state:'hidden'});
    await capture(id);
    if (await page.isVisible('#dialogueBox')) await talk();
  }
  async function file(ids) {
    for (const id of ids) {
      await inspect(id);
      await talk();
    }
  }
  async function scan(target) {
    await click('#agentDavid');
    await click('#scannerButton');
    await inspect(target);
  }
  async function confront(id, evidence) {
    await visible('#adventureConfront');
    await click('#boardButton');
    await visible('#boardOverlay');
    await visible('#boardConfront');
    await capture('board-'+id);
    if (extended) {
      await click('#linkClues');
      for (const [first,second,answer] of extras[id].links) {
        const pin = key => page.locator('[data-pin="'+key+'"]');
        if (first === 'signin') {
          await pin(first).click();
          await pin('toys').click();
          assert.equal(await page.isVisible('[data-infer]'), false);
          await pin(second).click();
          await click('[data-infer="0"]');
          await visible('[data-infer="0"].struck');
        } else {
          await pin(first).dragTo(pin(second), {steps:8});
        }
        await visible('[data-infer]');
        await capture('story-'+first);
        await click('[data-infer="'+answer+'"]');
        await visible('.news-cutting');
        await click('[data-clear]');
      }
      await click('#backToFile');
      evidence = extras[id].answers;
    }
    await click('#boardConfront');
    await visible('#confrontClaim');
    for (const [i,clue] of evidence.entries()) {
      const card = '#confrontChoices [data-evidence-id="'+clue+'"]';
      if (extended) {
        if (id==='daycare' && i===0) {
          // The first alibi rejects this exhibit, the second needs it.
          await click(card);
          await visible(card+'.rejected');
          await visible('#confrontChoices button:not(:disabled)');
        }
        await click('#pressWitness');
        assert.equal(await page.locator(card).isEnabled(),true);
        await capture('question-'+id+'-'+i);
      }
      await click(card);
      await visible('#confrontChoices .proof');
      assert.equal(await page.innerText('#confrontKicker').then(s=>s.toLowerCase()),extended?'david':'nick');
      if (extended && id==='daycare' && i===0) {
        await page.keyboard.press('Escape');
        await page.reload();
        await click('#continueButton');
        await scene('daycare');
        await click('#boardButton');
        assert.match(await page.innerText('#boardStats'),/2\/8 scoops/);
        await click('#boardConfront');
        await visible('#claimNumber');
        assert.match(await page.innerText('#claimNumber'),/2 of 2/i);
      } else {
        await click('#confrontChoices .primary-button');
      }
    }
    await talk();
    if (id !== 'finale') await click('#modalButton');
    await click('#cinemaSkip');
    if (id !== 'finale') await scene('hq');
    console.log('Closed', id);
  }

  await page.goto(url);
  assert.match(await page.title(), /Nick & David/);
  const title = page.locator('.title-art');
  await title.evaluate(image => image.decode());
  assert.match(await title.getAttribute('alt'), /Nick & David/);
  const art = await title.boundingBox();
  const menu = await page.locator('.title-actions').boundingBox();
  // The last line of the illustrated desktop title ends at 68% of the frame.
  assert.ok(menu.y > art.y + art.height * .68, 'Menu covers the illustrated subtitle');
  await capture('opening');
  await click('#startButton');
  await scene('hq');
  await capture('hq');
  await hotline('daycare');
  // Looking at objects is free. The note still needs a witness interview.
  const key = name => page.keyboard.press(name);
  const props = page.locator('.hotspot[data-item-id]');
  const seen = new Set();
  await key('h');
  for (let i=0,n=await props.count(); i<n; i++) {
    await key('ArrowRight');
    await visible('#fieldLens');
    seen.add(await page.locator('.under-glass').getAttribute('data-item-id'));
  }
  assert.equal(seen.size,await props.count());
  assert.ok(!seen.has('note') && seen.has('receipts'));
  await key('Escape');
  assert.equal(await page.isVisible('#fieldLens'),false);
  assert.match(await page.innerText('#currentCount'),/^0\/5/);
  await click('#boardButton');
  await click('[data-mug="witness"]');
  await visible('#interviewOther');
  await capture('interview');
  await click('#interviewOther');
  await talk();
  await click('#agentDavid');
  await visible('[data-item-id="note"]');
  await key('h');
  await page.locator('[data-item-id="receipts"]').hover();
  await visible('#fieldLens .lens-paper');
  assert.match(await page.innerText('.lens-paper'),/4,800/);
  assert.match(await page.innerText('#walkStatus'),/Enter to investigate/);
  await capture('lens');
  await key('Enter');
  await visible('#invoiceInspect');
  assert.equal(await page.isVisible('#fieldLens'),false);
  await click('#invoiceInspect');
  await click('#invoiceNext');
  await inspect('gag-sedan');
  await talk();
  assert.equal(await page.getAttribute('#agentDavid','aria-pressed'),'true','David takes over when Shifty leaves');
  await click('#scannerButton');
  await inspect('receipts');
  await click('[data-filter="uv"]');
  await click('#inkItem');
  await capture('uv');
  await page.reload();
  await click('#continueButton');
  await scene('daycare');
  await click('#revealObjects');
  await page.locator('[data-item-id="receipts"]').hover();
  await visible('#fieldLens .lens-paper');
  assert.match(await page.innerText('.lens-paper'),/Lobster/);
  await key('Escape');
  await scan('receipts');
  await click('[data-filter="uv"]');
  await click('#inkVendor');
  await click('#invoiceFile');
  await talk();
  await click('#agentNik');
  await file(['signin','empty-photo','toys','note']);
  await confront('daycare',['signin','receipts']);

  for (const {id,clues,lab,verdict,answer} of laterCases) {
    await hotline(id);
    await click('#agentNik');
    if (id !== 'finale') {
      for (const role of ['witness','owner']) {
        await click('.npc-'+role);
        await talk();
      }
    }
    await file(clues);
    await scan(lab);
    await visible('#fieldPuzzle');
    await capture('lab-'+id);
    if (id === 'charity') {
      for (const mark of ['boat-vendor','ledger-vendor','boat-amount','ledger-amount']) {
        await click('[data-mark="'+mark+'"]');
      }
    } else if (id === 'seniors') {
      for (const key of ['ArrowLeft','ArrowLeft','ArrowDown']) await page.keyboard.press(key);
    } else {
      for (const dial of [0,3,2,2,2,5,6,8,8]) await click('[data-relay="'+dial+'"]');
    }
    await visible('#fieldFile');
    if (await page.isVisible('#fieldChoices button')) await page.locator('#fieldChoices button').nth(answer).click();
    await click('#fieldFile');
    await talk();
    await confront(id,verdict);
  }
  await visible('#printReport');
  assert.match(await page.innerText('#pressStats'), /18 clues/);
  if (extended) {
    await visible('#cityDesk');
    assert.equal(await page.locator('.city-stories > div').count(),9);
    assert.match(await page.innerText('#pressRank'),/98\/100/);
    await click('[aria-label="Next clipping"]');
    await visible('.in-view');
  }
  await capture('newspaper');
  await click('#modalButton');
  await visible('#startButton');
  assert.equal(await page.isVisible('#continueButton'), false);
  assert.deepEqual(errors, []);
}

(async () => {
  const options = process.env.CHANNEL ? {channel:process.env.CHANNEL} : {};
  if (process.env.BROWSER_PATH) options.executablePath = process.env.BROWSER_PATH;
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage({viewport:{width:1366,height:768}, reducedMotion:normal?'no-preference':'reduce'});
    await play(page);
    console.log('Passed', engine.name(), shots);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
