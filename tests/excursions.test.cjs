const test=require('node:test');
const assert=require('node:assert/strict');
const {keys,paintRoom,normalize,act,clue}=require('../excursions.js');
const steps={
  hq:'can switch crank crank crank print',
  daycare:'cord bar2 bar0 bar3 bar1',
  charity:'right right winch winch',
  seniors:'ticket food1 food3 food2 food1 bell',
  finale:'moon mirror prism prism lens'
};
const mistakes={
  hq:'crank print switch print switch',
  daycare:'bar1 cord bar3 bar0 cord',
  charity:'left winch right winch',
  seniors:'food0 bell plate plate',
  finale:'lens prism prism prism prism'
};
function hit(k,s,id){
  const {svg,controls}=paintRoom(k,s);
  assert.ok(!/undefined|NaN|Infinity/.test(svg),k+' has invalid paint');
  assert.ok(controls.some(b=>b.id===id),k+' missing '+id);
  const [line,sound]=act(k,s,id);
  assert.ok(line&&sound,k+' must respond to '+id);
}
for(const key of keys){
  test(key+' excursion supports a wrong turn, a reload after every action and a permanent prize',()=>{
    let records=normalize({[key]:{}});
    const roundTrip=()=>{records=normalize(JSON.parse(JSON.stringify(records)));};
    for(const id of [...mistakes[key].split(' '),'gag','extra']){
      hit(key,records[key],id);
      roundTrip();
      assert.equal(records[key].won,false);
    }
    const route=steps[key].split(' ');
    for(const [i,id] of route.entries()){
      assert.ok(clue(key,records[key]));
      hit(key,records[key],id);
      roundTrip();
      assert.equal(records[key].won,i===route.length-1,id);
    }
    for(const b of paintRoom(key,records[key]).controls){
      hit(key,records[key],b.id);
      roundTrip();
      assert.equal(records[key].won,true);
    }
  });
  test(key+' illustrated objects remain distinct and in the field',()=>{
    const s=normalize({[key]:{}})[key];
    const {controls}=paintRoom(key,s);
    assert.equal(controls.length,new Set(controls.map(b=>b.id)).size);
    for(const a of controls) {
      assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=1100&&a.y+a.h<=540,a.id);
      assert.ok(a.w>=72&&a.h>=58,a.id);
      assert.ok(a.label);
      for(const b of controls.filter(b=>b!==a)){
        assert.ok(a.x+a.w/2<b.x||a.x+a.w/2>b.x+b.w||a.y+a.h/2<b.y||a.y+a.h/2>b.y+b.h,a.id+' overlaps '+b.id);
      }
    }
  });
}
test('A legacy or damaged save cannot inject instructions or poison the paint values',()=>{
  assert.deepEqual(normalize(undefined),{});
  assert.deepEqual(normalize({room:{won:true},daycare:null}),{});
  const cleaned=normalize({daycare:{notes:'3333',won:'true'},hq:{frame:-5},charity:{crane:19},seniors:{stack:'<svg/>'}});
  assert.equal(cleaned.daycare.notes,'');
  assert.equal(cleaned.daycare.won,false);
  assert.equal(cleaned.hq.frame,0);
  assert.equal(cleaned.charity.crane,0);
  assert.equal(cleaned.seniors.stack,'');
});
test('The gull’s family returns without changing the crane, preserving either discovery order',()=>{
  for(const first of ['cap','rescue']){
    let c=normalize({charity:{}}).charity;
    function play(id){
      hit('charity',c,id);
      c=normalize({charity:{...c}}).charity;
    }
    const cap=()=>steps.charity.split(' ').forEach(play);
    if(first==='cap')cap();
    const original={...c};
    play('extra');
    assert.equal(c.nest,1);
    play('bottle');
    assert.equal(c.nest,2);
    play('bottle');
    play('beacon');
    assert.equal(c.nest,3);
    assert.equal(c.beacon,true);
    for(const field of ['crane','hook','depth','won'])assert.equal(c[field],original[field]);
    if(first==='rescue')cap();
    assert.equal(c.won,true);
    assert.equal(c.nest,3);
  }
});
test('Lighting the beacon before meeting the gull reveals its matching seal and starts the rescue',()=>{
  const s=normalize({charity:{}}).charity;
  const marks=()=>paintRoom('charity',s).svg.match(/class="ex-seal"/g).length;
  assert.equal(marks(),3);
  assert.match(act('charity',s,'beacon')[0],/anchor.*bottle/);
  assert.equal(s.nest,1);
  assert.equal(marks(),4);
  hit('charity',s,'bottle');
  hit('charity',s,'beacon');
  hit('charity',s,'beacon');
  assert.equal(s.nest,2);
  hit('charity',s,'bottle');
  assert.equal(s.nest,3);
  assert.equal(s.won,false);
});
