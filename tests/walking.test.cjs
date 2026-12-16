const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const model = require('../walk-model.js');
test('Free walking stays on the pavement; routes cross the safe lane', () => {
  assert.deepEqual(model.ground(-20,30),{x:8,y:78});
  assert.deepEqual(model.ground(120,110),{x:94,y:94});
  assert.deepEqual(model.route({x:53,y:72},{x:74,y:73}),[{x:53,y:82},{x:74,y:82},{x:74,y:73}]);
});
function setup(animated=false) {
  const elements=new Map(), timers=new Map(), frames=new Map(); let sequence=0;
  function el() { const classes=new Set(); return {dataset:{},style:{setProperty(){}},classList:{add(...ns){ns.forEach(n=>classes.add(n))},remove(...ns){ns.forEach(n=>classes.delete(n))},toggle(n,on){on?classes.add(n):classes.delete(n)},contains(n){return classes.has(n)}},setAttribute(){},addEventListener(){},appendChild(){},replaceChildren(){},querySelector(){return {textContent:'',style:{}}},querySelectorAll(){return []}}; }
  const document={getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id)},createElement:el,addEventListener(){}};
  const state={phase:'case',activeCaseIndex:0,firstCase:{agent:'nik'}};
  const ctx=vm.createContext({document,state,WalkScenes:require('../walking-scenes.js'),WalkModel:model,performance:{now:()=>0},reducedMotion:{matches:true},getActiveDialog:()=>null,CaseCinema:{active:false},setTimeout(fn){timers.set(++sequence,fn);return sequence},clearTimeout(id){timers.delete(id)},requestAnimationFrame(fn){frames.set(++sequence,fn);return sequence},cancelAnimationFrame(id){frames.delete(id)}});
  let now=0;
  if(animated) {
    ctx.reducedMotion.matches=false;
    ctx.performance.now=()=>now;
    ctx.StageArt={render(){},react(){},stride(){return true},reach(){return true}};
  }
  vm.runInContext(fs.readFileSync(require.resolve('../walking.js'),'utf8')+'\nthis.walk=WalkScene',ctx);
  document.getElementById('caseTransition').classList.add('hidden');
  ctx.walk.render();
  const flush=()=>{now+=16;for(const [id,fn] of [...frames]){frames.delete(id);fn(now)}for(const [id,fn] of [...timers]){timers.delete(id);fn()}};
  return {walk:ctx.walk,flush,state,art:ctx.StageArt,world:document.getElementById('sceneWorld')};
}
test('The receipt reaction cancels with the pickup and stays off when the owner is distracted',()=>{
  const {walk,flush,state,world}=setup(true);
  let visits=0;
  state.firstCase.agent='david';
  walk.approach('receipts',()=>visits++);
  for(let n=0;n<300&&!world.classList.contains('caught');n++)flush();
  assert.ok(world.classList.contains('caught')&&world.classList.contains('desk-shot'));
  walk.cancel();
  assert.ok(!world.classList.contains('caught')&&!world.classList.contains('desk-shot'));
  state.firstCase.distracted=true;
  walk.approach('receipts',()=>visits++);
  for(let n=0;n<300;n++){
    flush();
    assert.equal(world.classList.contains('caught'),false);
  }
  assert.equal(visits,1);
  assert.equal(world.classList.contains('desk-shot'),false);
});
test('A replacement destination cancels the old interaction and fires the new one once',()=>{
  const {walk,flush}=setup();let old=0,next=0;
  walk.approach('receipts',()=>old++);walk.approach('witness',()=>next++);flush();flush();
  assert.equal(old,0);assert.equal(next,1);
});
test('Cancel, agent switch cancellation, and leaving a case discard pending actions',()=>{
  const {walk,flush,state}=setup();let count=0;
  walk.approach('receipts',()=>count++);walk.cancel();flush();
  walk.approach('receipts',()=>count++);state.phase='hq';flush();
  assert.equal(count,0);
});
test('Scanner locks input during its sequence and reset cancels its completion',()=>{
  const {walk,flush}=setup();let scans=0,clicks=0;
  walk.scan(()=>scans++);assert.equal(walk.busy,true);walk.approach('witness',()=>clicks++);flush();
  assert.equal(scans,1);assert.equal(clicks,0);assert.equal(walk.busy,false);
  walk.scan(()=>scans++);walk.reset();flush();assert.equal(scans,1);
});

test('Contact plays once before a gag is logged, even when hurrying or reducing motion',()=>{
  for(const [animated,hurry] of [[true,false],[true,true],[false,false]]){
    const {walk,flush}=setup(animated);
    const events=[];
    const approach=()=>walk.approach('gag-crayons',()=>events.push('logged'),hurry,()=>events.push('sound'));
    approach();
    walk.cancel();
    flush();
    assert.deepEqual(events,[]);
    approach();
    for(let n=0;n<300;n++)flush();
    assert.deepEqual(events,['sound','logged']);
    if(animated&&!hurry){
      approach();
      for(let n=0;n<300&&events.length===2;n++)flush();
      walk.cancel();
      flush();
      assert.deepEqual(events,['sound','logged','sound']);
    }
  }
});

test('A reversal plants before departure and can be interrupted without triggering the old action',()=>{
  const {walk,flush,art}=setup(true);
  const marks=[];
  art.turn=(actor,t)=>{
    if(actor.id==='nik') marks.push([actor.x,actor.y,t]);
    return true;
  };
  let old=0,next=0;
  walk.approach('gag-crayons',()=>old++);
  for(let i=0;i<10;i++) flush();
  assert.ok(marks.length>5);
  assert.ok(marks.every(([x,y])=>x===45 && y===82));
  assert.ok(marks[0][2]<marks.at(-1)[2]);
  walk.approach('toys',()=>next++);
  for(let i=0;i<260;i++) flush();
  assert.equal(old,0);
  assert.equal(next,1);
  assert.equal(walk.moving,false);
});

test('David sets both feet, turns at the desk, then reaches without changing ground position',()=>{
  const {walk,flush,art,state}=setup(true);
  state.firstCase.agent='david';
  const action=[];
  for (const kind of ['stride','turn','reach']) art[kind]=(actor)=>{
    if(actor.id==='david') action.push({kind,x:actor.x,y:actor.y});
    return true;
  };
  let count=0;
  walk.approach('receipts',()=>count++);
  for(let i=0;i<360;i++)flush();
  assert.equal(count,1);
  assert.deepEqual(action.filter((p,i)=>p.kind!==action[i-1]?.kind).map(p=>p.kind),['stride','turn','reach']);
  assert.ok(action.filter(p=>p.kind!=='stride').every(p=>p.x===52&&p.y===70));
});
