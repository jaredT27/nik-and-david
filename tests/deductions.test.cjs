const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const D = require('../deductions.js');

function game() {
  const element = {classList:{toggle(){},add(){},remove(){}},addEventListener(){},setAttribute(){}};
  const sandbox = {
    document:{getElementById(){return element},addEventListener(){}},
    window:{matchMedia(){return {matches:true}},addEventListener(){}},
    FirstCaseModel:require('../first-case-model.js'),
    AdventureModel:require('../adventure-model.js'),
    Deductions:D
  };
  return vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../game.js'),'utf8') +
    '\n({files:[...CASES, FINALE], state, serializeSave, sanitizeSave, applySave, getScore})', sandbox);
}

test('Every filed photo can help break a story in its own case, in either pin order', () => {
  const {files} = game();
  assert.equal(new Set(D.stories.map(s => s.id)).size, 8);
  for (const file of files) {
    const stories = D.cases[file.id];
    const evidence = new Set(Array.from(file.evidence,e => e.id));
    assert.equal(stories.length,2);
    assert.deepEqual(new Set(stories.flatMap(s => s.pairs.flat())), evidence);
    for (const story of stories) {
      assert.equal(story.options.length,3);
      assert.equal(story.reasons.length,story.options.length);
      assert.equal(story.reasons.filter(reason => reason === '').length,1);
      assert.ok(story.headline && story.copy && story.question && story.lead);
      for (const [a,b] of story.pairs) {
        assert.notEqual(a,b);
        assert.equal(D.find(file.id,a,b),story);
        assert.equal(D.find(file.id,b,a),story);
        assert.equal(D.available(story,new Set([a])),undefined);
        assert.ok(D.available(story,new Set([a,b])));
      }
    }
    for (const a of evidence) {
      assert.ok(D.facts[a]);
      assert.equal(D.find(file.id,a,a),undefined);
      for (const b of evidence) {
        if (a === b || D.find(file.id,a,b)) continue;
        const note = D.miss(file.id,a,b,evidence);
        assert.ok(note?.length > 15, 'Need useful feedback for ' + a + ' / ' + b);
      }
    }
  }
});

test('Only stories backed by an actual filed pair survive save and restore', () => {
  const {state,serializeSave,sanitizeSave,applySave,getScore} = game();
  state.phase = 'case';
  state.activeCaseIndex = 0;
  state.collected.daycare.add('signin');
  state.finaleFound.add('secret-lair');
  const raw = JSON.parse(JSON.stringify(serializeSave()));
  raw.deductions = ['invented','fog','roll','roll','supplies'];
  assert.equal(sanitizeSave(raw).deductions.size,0);
  raw.collected.daycare.push('note');
  applySave(sanitizeSave(raw));
  assert.deepEqual([...state.deductions],['roll']);
  assert.equal(getScore(),100);
  const legacy = serializeSave();
  delete legacy.deductions;
  assert.equal(sanitizeSave(legacy).deductions.size,0);
  assert.equal(sanitizeSave(legacy).collected.daycare.size,2);
  assert.equal(sanitizeSave({...legacy,deductions:'roll'}).deductions.size,0);
});

test('Alternative links count once and the complete special edition can be restored', () => {
  const collected = {}, finaleFound = new Set();
  for (const [id,stories] of Object.entries(D.cases)) {
    const found = id === 'finale' ? finaleFound : (collected[id] = new Set());
    stories.forEach(s => s.pairs.at(-1).forEach(item => found.add(item)));
  }
  const ids = D.stories.map(s => s.id);
  assert.deepEqual(D.restore([...ids,...ids],collected,finaleFound),new Set(ids));
  assert.equal(D.restore(ids,{},finaleFound).size,2);
  assert.equal(D.restore(ids,collected,new Set()).size,6);
});

test('The ledger lists the account code without revealing the monitor solution', () => {
  assert.match(D.facts['master-ledger'],/SW.001/);
  assert.doesNotMatch(D.facts['master-ledger'],/Swindlah/);
  assert.match(D.facts['money-monitor'],/Swindlah/);
});
