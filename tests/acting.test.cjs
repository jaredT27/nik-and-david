const test = require('node:test');
const assert = require('node:assert/strict');
const {expression,speech,cast} = require('../portraits.js');

test('Dialogue and confrontations use the same ten painted characters and witness aliases',()=>{
  const models=new Set(Object.values(cast));
  assert.equal(models.size,10);
  assert.equal(cast['Conspiracy Carl'],cast.Carl);
  assert.equal(cast['Old Man Henderson'],cast.Henderson);
  for(const model of models){
    const [,size,cols,rows]=model.atlas;
    assert.ok(model.index>=0 && model.index<cols*rows);
    assert.equal(model.brows.length,2);
    const [left,right]=model.eyes;
    const [x,y,w,h]=model.mouth;
    assert.ok(left[0]<x && right[0]>x && y>left[1] && y>right[1]);
    assert.ok(x+w<size && y+h<size && x>w && y>h);
    if (model.hand) assert.ok(model.hand[0]>right[0]+right[2]);
  }
});

test('Speech advances with the typewriter and stops immediately on reveal',()=>{
  const line='Open the book, please.';
  assert.equal(speech(line,0),'rest');
  assert.equal(speech(line,1),'round');
  assert.equal(speech(line,4),speech(line,1));
  assert.equal(speech(line,line.length),'rest');
  assert.equal(speech(line,line.length+5),'rest');
  assert.equal(speech('Major case',1),'shut');
  assert.equal(speech('Hello. Wait',6),'shut');
  assert.equal(speech('Every file',1),'wide');
  assert.equal(speech('Apple cart',1),'open');
});

test('Question, retort and verdict use distinct reactions',()=>{
  const response=(speaker,text)=>expression({speaker,text});
  assert.equal(response('Nick','Do you know them?'),'skeptical');
  assert.equal(response('David','Fraud busted.'),'proud');
  assert.equal(response('Ms. Shifty','We are preserving childhood.'),'wary');
  assert.equal(response('Carl','Invisible!'),'alarm');
  assert.equal(response('Nick','The ink is the same.'),'firm');
});
