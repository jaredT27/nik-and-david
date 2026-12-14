const test = require('node:test');
const assert = require('node:assert/strict');
const { normalize, reveal, step } = require('../first-case-model.js');
const { normalizeLabs, moveTracing, relayStart, rotateRelay, trace, relayHint } = require('../adventure-model.js');

const ready = { agent: 'david', inspected: true, distracted: true };
test('UV recovers two distinct ink marks in either order across save and resume', () => {
  for (const [first, second] of [['vendor', 'item'], ['item', 'vendor']]) {
    const one = reveal(normalize(ready), true, 'uv', first);
    assert.equal(step(one, true, false), 'scan');
    assert.deepEqual(one.ink, [first]);
    const resumed = normalize(JSON.parse(JSON.stringify(one)));
    assert.equal(reveal(resumed, true, 'uv', first), resumed);
    const both = reveal(resumed, true, 'uv', second);
    assert.equal(both.restored, true);
    assert.equal(step(both, true, false), 'file');
    assert.equal(step(both, true, true), 'search');
  }
});

test('Wrong tools, characters and unknown ink marks cannot silently solve the receipt', () => {
  const initial = normalize(ready);
  for (const [witness, filter, id] of [[true, 'visible', 'item'], [true, 'heat', 'vendor'],
      [false, 'uv', 'item'], [true, 'uv', 'scribble']]) {
    assert.equal(reveal(initial, witness, filter, id), initial);
  }
  for (const patch of [{agent:'nik'}, {inspected:false}, {distracted:false}]) {
    const p = normalize({...ready, ...patch});
    assert.equal(reveal(p, true, 'uv', 'vendor'), p);
  }
  assert.deepEqual(normalize({ ...ready, ink: ['item', 'item', 'other'] }).ink, ['item']);
  assert.deepEqual(normalize({ink:['item','vendor']}).ink, []);
  assert.deepEqual(normalize({ ...ready, restored:true }).ink, ['vendor','item']);
  assert.deepEqual(normalize(undefined, true).ink, ['vendor','item']);
});

test('Lab progress migrates from old saves and ignores bogus marks, turns and positions', () => {
  assert.deepEqual(normalizeLabs(), {});
  assert.deepEqual(normalizeLabs(null), {});
  assert.deepEqual(normalizeLabs({charity:['boat-vendor','boat-vendor','kennel'], seniors:{x:5,y:0}, finale:[3]}),
    {charity:['boat-vendor']});
  assert.deepEqual(normalizeLabs({seniors:{x:'1',y:0}, finale:[...relayStart.slice(0,8),-1]}), {});
  const partial = {charity:['boat-amount'], seniors:{x:-1,y:2}, finale:rotateRelay(relayStart,0)};
  const saved = normalizeLabs(JSON.parse(JSON.stringify(partial)));
  assert.deepEqual(saved, partial);
  assert.notEqual(saved.finale, partial.finale);
});

test('Drag snapping and arrow keys reach the same tracing registration, even after an overshoot', () => {
  const start = {x:2,y:-1};
  assert.deepEqual(moveTracing(start,-1.9,1.1), {x:0,y:0});
  const left = moveTracing(start,-1,0);
  const twice = moveTracing(left,-1,0);
  assert.deepEqual(moveTracing(twice,0,1), {x:0,y:0});
  assert.deepEqual(moveTracing(start,-17,27), {x:-3,y:3});
});

test('The tower traces reciprocal paths, rejects decoys and accepts all three linked sources', () => {
  const turns = [0,3,2,2,2,5,6,8,8].reduce((t,i) => rotateRelay(t,i),relayStart);
  assert.equal(trace(relayStart).solved, false);
  const complete = trace(turns);
  assert.deepEqual(complete.sources, [0,3,6]);
  assert.equal(complete.verified.size, 9);
  assert.equal(complete.solved, true);
  for (let index=0;index<9;index++) {
    const broken = rotateRelay(turns,index);
    assert.equal(trace(broken).solved, false);
    assert.deepEqual(rotateRelay(broken,index,3), turns);
  }
  const redirected = trace(rotateRelay(turns,8));
  assert.deepEqual([...redirected.decoys], [8]);
  assert.deepEqual(redirected.sources, [0,3]);
});

test('The next relay hint always gets closer, including after wrong turns and a reload', () => {
  for (const start of [relayStart,Array(9).fill(3),Array(9).fill(0),[2,3,0,2,1,3,0,0,3]]) {
    let turns = start;
    for (let count=0;count<9 && !trace(turns).solved;count++) {
      const {index,steps} = relayHint(turns);
      assert.ok(steps>=1 && steps<=3);
      turns = normalizeLabs({finale:rotateRelay(turns,index,steps)}).finale;
    }
    assert.equal(trace(turns).solved, true);
    assert.equal(relayHint(turns), null);
  }
});
