const test = require('node:test');
const assert = require('node:assert/strict');
const {frame,cycle,detail,observations} = require('../lens.js');
const scenes = require('../walking-scenes.js');

test('Every prop gets a magnified crop inside the painting and a label above the controls', () => {
  for (const scene of Object.values(scenes)) {
    const props=Object.values(scene).filter(p=>p[4]);
    for (const point of props) {
      const {left,top,scale,px,py,angle}=frame(point,props);
      assert.ok(left>=11 && left<=89 && top>=24 && top<=69,point[6]);
      assert.ok(px>=0 && px<=100 && py>=0 && py<=100);
      assert.ok(scale*.16>1);
      // Recover the image point under the centre from CSS background-position.
      const sampled=(position,zoom)=>position+(50-position)/zoom;
      assert.ok(Math.abs(sampled(px,scale)-point[0])<.01,point[6]);
      assert.ok(Math.abs(sampled(py,scale*9/16)-point[1])<.01,point[6]);
      assert.ok(Math.abs(left+14*Math.cos(angle*Math.PI/180)-point[0])<.01);
      assert.ok(Math.abs(top+14*Math.sin(angle*Math.PI/180)*16/9-point[1])<.01);
    }
  }
});

test('A crowded desk keeps the lens off neighbouring markers and nearby faces when space permits',()=>{
  const props=Object.values(scenes.daycare).filter(p=>p[4]);
  const view=frame(scenes.daycare.receipts,props,[[45,60],[83,69],[70,50],[31,71]]);
  assert.equal(view.covered,0);
});

test('Keyboard browsing wraps only within the supplied visible targets',()=>{
  const targets=['signin','receipts','toys'];
  assert.equal(cycle(targets,null,1),'signin');
  assert.equal(cycle(targets,'signin',-1),'toys');
  assert.equal(cycle(targets,'toys',1),'signin');
  assert.equal(cycle(targets,'note',-1),'toys');
  assert.equal(cycle([],null,1),undefined);
});

test('Magnified paperwork follows the lab state without revealing hidden answers',()=>{
  assert.equal(detail('receipts',{ink:['vendor']})[1],'Crayons & snacks');
  assert.equal(detail('receipts',{ink:['item']})[1],'Lobster × 12');
  assert.equal(detail('receipts',{restored:true})[1],'Lobster × 12');
  assert.ok(!detail('ledger',{},false).includes('$118,000'));
  assert.ok(detail('ledger',{},true).includes('$118,000'));
  assert.equal(detail('gag-award',{},true),undefined);
  assert.ok(detail('gag-award',{},false,true).includes('MV-204'));
});

test('Each visible prop offers a detail without granting evidence',()=>{
  for (const scene of Object.values(scenes)) {
    for (const [id,point] of Object.entries(scene)) {
      if (!point[4]) continue;
      const state=Object.freeze({ink:Object.freeze([])});
      assert.ok(detail(id,state,false)?.length===3 || observations[id],id);
    }
  }
});
