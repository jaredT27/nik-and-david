const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const scenes=require('../walking-scenes.js');

function createRoom() {
  let action, now=0, queued, key='hq';
  const gestures=[];
  function node(){
    return {
      isConnected:true,style:{},dataset:{},
      setAttribute(k,v){this[k]=v;},
      classList:{add(){},remove(){},toggle(){},contains:k=>k==='hidden'},
      addEventListener(k,fn){ if(k==='click')action=fn; },
      remove(){this.isConnected=false;},appendChild(){},
      querySelectorAll:()=>[],querySelector:()=>null,
      set innerHTML(html){this.firstChild={children:Array.from({length:3},node)}}
    };
  }
  const world=node(), state={firstCase:{agent:'nik'},life:{},observations:{hq:new Set()}};
  const context=vm.createContext({
    document:{getElementById:()=>world,body:node(),createElement:node},
    window:{},WalkScenes:scenes,WalkModel:require('../walk-model.js'),state,
    StageArt:{perform(...args){gestures.push(args);},poseActor(){}},
    WalkScene:{enabled:()=>true,sceneKey:()=>key,cancel:()=>context.window.Life.cancel()},
    FieldKit:{clear(){}},ASSETS:{david:'d',nik:'n'},CaseCinema:{active:false},
    getActiveDialog:()=>null,reducedMotion:{matches:false},
    setTimeout(){},clearTimeout(){},performance:{now:()=>now},
    requestAnimationFrame(fn){queued=fn;return 1;},cancelAnimationFrame(){queued=null;},
    saveGame(){},showDialogue(){},playSfx(){}
  });
  vm.runInContext(fs.readFileSync(require.resolve('../life.js'),'utf8'),context);
  const life=context.window.Life;
  const actors={nik:{id:'nik',x:40,y:80,facing:1,el:node()},david:{id:'david',x:70,y:87,facing:-1,el:node()}};
  return {life,state,actors,gestures,context,
    choose(name){key=name;life.mount(key,actors,()=>{});action();},
    advance(ms){now+=ms;queued?.(now);}
  };
}

test('All fifteen field observations have a repeat exchange without altering the first visit',()=>{
  const {life}=createRoom();
  const first=[{speaker:'Nick',text:'First visit.'}];
  const ids=Object.values(scenes).flatMap(room=>Object.keys(room).filter(k=>k.startsWith('gag-')));
  assert.equal(ids.length,15);
  for(const id of ids) {
    assert.equal(life.lines(id,first,true),first);
    const dialogue=life.lines(id,first,false);
    assert.equal(dialogue[0].speaker,'Nick');
    assert.equal(dialogue[1].speaker,'David');
    assert.ok(dialogue.every(line=>line.avatar&&line.text));
  }
});

test('Landing reverses on replay and the reaction is triggered only after contact',()=>{
  const {life,state,actors,gestures}=createRoom();
  for(const again of [false,true]){
    if(again)state.observations.hq.add('gag-cabinet');
    life.start('gag-cabinet',actors.nik,actors.david);
    life.frame(.53);
    assert.equal(gestures.some(([, , ,blink])=>blink),false);
    life.frame(.62);
    const impact=gestures.find(([, , ,blink])=>blink);
    assert.equal(impact[0].id,again?'nik':'david');
    life.frame(.99);
    assert.ok(gestures.slice(-2).every(([, , , , ,time])=>time>.97));
    life.cancel();
    assert.equal(life.active,false);
    gestures.length=0;
    life.frame(.8);
    assert.equal(gestures.length,0);
  }
});

test('Pigeon Post cancels before credit, awards once per room, and works with reduced motion',()=>{
  const {life,choose,state,advance,context}=createRoom();
  choose('hq');advance(1160);life.cancel();advance(2200);
  assert.equal(state.life.hq,undefined);
  choose('hq');advance(2290);
  assert.equal(state.life.hq,true);
  context.reducedMotion.matches=true;
  for(const key of Object.keys(scenes))choose(key);
  assert.deepEqual(Object.keys(state.life).sort(),Object.keys(scenes).sort());
  assert.equal(state.observations.hq.size,0);
});

test('A slower outfit decoder cannot leave one detective in the previous costume',async()=>{
  const {life,context}=createRoom();
  const releases=[],published=[];
  Object.assign(context,{
    Image:class {
      constructor(){this.naturalWidth=this.naturalHeight=1;}
      decode(){return this.src.startsWith('assets/')?Promise.resolve():new Promise(done=>releases.push(done));}
    },
    Path2D:class {}, URL:{createObjectURL:()=> 'blob:test'}
  });
  context.document.body.classList.contains=cls=>cls==='undercover';
  context.document.body.style.setProperty=k=>published.push(k);
  context.document.createElement=()=>({
    getContext:()=>({drawImage(){},getImageData:()=>({data:new Uint8ClampedArray(4)}),putImageData(){},
      setTransform(){},translate(){},rotate(){},fill(){},stroke(){},beginPath(){},moveTo(){},lineTo(){}}),
    toBlob:done=>done({})
  });
  const ready=life.wardrobe();
  await new Promise(setImmediate);
  assert.equal(releases.length,2);
  releases[1]();
  await new Promise(setImmediate);
  assert.equal(life.alternate('david'),undefined);
  assert.equal(life.alternate('nik'),undefined);
  assert.deepEqual(published,[]);
  releases[0]();
  await ready;
  assert.ok(life.alternate('david')&&life.alternate('nik'));
  assert.deepEqual(published,['--uniform-nik','--uniform-david']);
});
