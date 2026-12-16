const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const model = require('../first-case-model.js');

test('Scanning requires David, inspected ink, a witness clue, and the distraction', () => {
  const ready = { agent: 'david', inspected: true, distracted: true };
  assert.equal(model.canScan(ready, true), true);
  for (const patch of [{ agent: 'nik' }, { inspected: false }, { distracted: false }]) {
    assert.equal(Boolean(model.canScan({ ...ready, ...patch }, true)), false);
  }
  assert.equal(model.canScan(ready, false), false);
});

test('Puzzle advances logically even when inspection happens before the interview', () => {
  const p = model.normalize();
  assert.equal(model.step(p, false, false), 'witness');
  p.inspected = true;
  assert.equal(model.step(p, false, false), 'witness');
  assert.equal(model.step(p, true, false), 'distract');
  p.distracted = true;
  assert.equal(model.step(p, true, false), 'scan');
  p.restored = true;
  assert.equal(model.step(p, true, false), 'file');
  assert.equal(model.step(p, true, true), 'search');
});

test('Legacy collected receipts remain solved; malformed puzzle fields are normalized', () => {
  assert.equal(model.normalize(undefined, true).restored, true);
  const p = model.normalize({ agent: 'villain', restored: true, distracted: true, hints: { scan: 2, file: 999, other: 1 } });
  assert.equal(p.agent, 'nik');
  assert.equal(p.restored, false);
  assert.equal(p.distracted, false);
  assert.deepEqual(p.hints, { scan: 2 });
  assert.doesNotThrow(() => model.normalize(null));
});

function gameContext() {
  const nodes = new Map();
  const document = {
    getElementById(id) {
      if (!nodes.has(id)) nodes.set(id, {
        classList: { add() {}, remove() {}, toggle() {}, contains() { return true; } },
        style: { setProperty() {} }, addEventListener() {}, setAttribute() {}, textContent: ''
      });
      return nodes.get(id);
    }, addEventListener() {}
  };
  const context = vm.createContext({
    document, console, FirstCaseModel: model, AdventureModel: require('../adventure-model.js'),
    window: { matchMedia: () => ({ matches: true }), addEventListener() {}, localStorage: { getItem: () => null } }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../game.js'), 'utf8') + '\nthis.api = { state, serializeSave, sanitizeSave, applySave, CASES, FINALE, validWrongKeys, wrongPickKey };', context);
  return context.api;
}

test('Real game save round-trip retains the distraction, restored ink, investigator, and hint tier', () => {
  const { state, serializeSave, sanitizeSave, applySave } = gameContext();
  state.phase = 'case'; state.activeCaseIndex = 0;
  state.interviews.daycare.witness = true;
  state.firstCase = { agent: 'david', inspected: true, distracted: true, restored: true, hints: { scan: 2 } };
  const restored = sanitizeSave(JSON.parse(JSON.stringify(serializeSave())));
  applySave(restored);
  assert.equal(state.firstCase.agent, 'david');
  assert.equal(state.firstCase.restored, true);
  assert.equal(state.firstCase.hints.scan, 2);
  assert.equal(model.canScan(state.firstCase, state.interviews.daycare.witness), true);
  assert.equal(state.collected.daycare.has('receipts'), false, 'Scanning must not silently file evidence');
});

test('Real legacy saves without puzzle state retain existing receipt progress', () => {
  const { state, serializeSave, sanitizeSave } = gameContext();
  state.phase = 'case'; state.activeCaseIndex = 0;
  state.collected.daycare.add('receipts');
  const raw = serializeSave(); delete raw.firstCase;
  const saved = sanitizeSave(raw);
  assert.equal(saved.firstCase.restored, true);
  assert.equal(saved.collected.daycare.has('receipts'), true);
});

test('Saving and continuing keeps partial work at each bench without accepting invented evidence', () => {
  const { state, serializeSave, sanitizeSave, applySave } = gameContext();
  state.phase = 'case';
  state.activeCaseIndex = 0;
  state.interviews.daycare.witness = true;
  state.firstCase = { agent:'david', inspected:true, distracted:true, ink:['item'] };
  const labs = { charity:['boat-vendor'], seniors:{x:1,y:-2}, finale:[0,1,3,2,0,2,1,0,1] };
  state.labs = labs;
  const raw = JSON.parse(JSON.stringify(serializeSave()));
  raw.labs.charity.push('invented');
  raw.collected.daycare = ['invented'];
  state.labs = {};
  applySave(sanitizeSave(raw));
  assert.deepEqual(state.labs, labs);
  assert.deepEqual(state.firstCase.ink, ['item']);
  assert.equal(state.firstCase.restored, false);
  assert.equal(state.collected.daycare.size, 0);
  delete raw.labs;
  assert.deepEqual(sanitizeSave(raw).labs, {});
});

test('Every statement has a distinct, answerable follow-up with independent penalties', () => {
  const { CASES, FINALE, validWrongKeys, wrongPickKey } = gameContext();
  const penalties = validWrongKeys();
  const questions = new Set();
  for (const source of [...CASES, FINALE]) {
    source.claims.forEach((claim, index) => {
      const other = claim.followUp;
      questions.add(other.question);
      assert.notEqual(claim.evidence, other.evidence);
      for (const line of [claim, other]) {
        assert.ok(line.text && line.win && line.retort);
        assert.equal(source.evidence.filter(e => e.id === line.evidence).length, 1);
        for (const e of source.evidence) {
          const key = wrongPickKey(source, index, line, e);
          assert.equal(penalties.has(key), e.id !== line.evidence);
          if (line === claim) assert.equal(key, source.id + ':claim:' + index + ':evidence:' + e.id);
        }
      }
    });
  }
  assert.equal(questions.size, 9);
});

test('A saved claim resumes only in the same case with a complete file', () => {
  const { state, serializeSave, sanitizeSave, applySave, CASES } = gameContext();
  state.phase = 'case';
  state.activeCaseIndex = 0;
  state.collected.daycare = new Set(CASES[0].evidence.map(e => e.id));
  state.hearing = {id:'daycare', index:1};
  const raw = JSON.parse(JSON.stringify(serializeSave()));
  state.hearing = null;
  applySave(sanitizeSave(raw));
  assert.equal(state.hearing.index, 1);
  for (const hearing of [undefined, {id:'charity',index:1}, {id:'daycare',index:2}, {id:'daycare',index:.5}]) {
    assert.equal(sanitizeSave({...raw, hearing}).hearing, null);
  }
  raw.collected.daycare.pop();
  assert.equal(sanitizeSave(raw).hearing, null);
});
