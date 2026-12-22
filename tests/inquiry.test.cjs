const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Inquiry = require('../inquiry.js');
const puzzle = require('../first-case-model.js');
const rooms = [
  {id:'daycare', paper:'receipts', proof:'empty-photo', prop:'gag-juice', backup:'signin', claim:1},
  {id:'charity', paper:'ledger', proof:'food', prop:'gag-squeak', backup:'kennels', claim:1},
  {id:'seniors', paper:'attendance', proof:'medicare', prop:'gag-bingo', backup:'meal-trays', claim:0}
];
const script = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
function play(room) {
  const context = vm.createContext({
    document:{
      getElementById:()=>({addEventListener(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}}),
      addEventListener(){}
    },
    window:{matchMedia:()=>({matches:true}),addEventListener(){}},
    FirstCaseModel:puzzle, AdventureModel:require('../adventure-model.js')
  });
  vm.runInContext(script('inquiry.js'),context);
  vm.runInContext(script('game.js') + `
    this.api={state,CASES,FINALE,Inquiry,serializeSave,sanitizeSave,applySave};
    saveGame=playSfx=refreshCurrentView=showToast=()=>{};
    showDialogue=(lines)=>{state.dialogue.lines=lines;};
    collectEvidence=(file,item,verified)=>{
      if (!verified) throw new Error('Unverified pickup');
      state.collected[file.id].add(item.id);
    };`, context);
  const {state,CASES,Inquiry:game} = context.api;
  const file = CASES.find(f=>f.id===room.id);
  state.phase='case';
  state.activeCaseIndex=state.nextCaseIndex=CASES.indexOf(file);
  state.completedCases=new Set(CASES.slice(0,state.activeCaseIndex).map(f=>f.id));
  const lines=()=>state.dialogue.lines;
  const pick=(line,key)=>{
    const action=line.actions.find(a=>a.id===key);
    assert.ok(action,'Missing action '+key);
    action.run();
    lines().forEach(row=>assert.ok(row.text && row.speaker && row.avatar));
  };
  const interview=(role,key)=>{
    const first={...file[role].lines[0]};
    game.decorate(file,role,first);
    pick(first,key);
  };
  const restore=()=>{
    const raw=JSON.parse(JSON.stringify(context.api.serializeSave()));
    context.api.applySave(context.api.sanitizeSave(raw));
    assert.equal(state.phase,'case');
  };
  return {...context.api,file,lines,interview,restore,
    item:id=>file.evidence.find(item=>item.id===id),
    choose:key=>pick(lines()[0],key),
    testify:()=>interview('witness','witness'),
    challenge:()=>interview('owner','challenge')};
}

test('No legacy save or injected note opens a case or awards an admission',()=>{
  assert.deepEqual(Inquiry.restore(),{});
  assert.deepEqual(Inquiry.restore({daycare:{tip:true,route:'bluff'},finale:{tip:true}}),{});
  const onlyWitness={daycare:{witness:true}};
  const value={daycare:{tip:true,route:'bluff',exposed:true,shown:'bad',html:'<script>'}};
  assert.deepEqual(Inquiry.restore(value,{},onlyWitness),{daycare:{tip:true}});
  onlyWitness.daycare.owner=true;
  assert.deepEqual(Inquiry.restore(value,{},onlyWitness),{daycare:{tip:true,exposed:true}});
  assert.deepEqual(Inquiry.summary({daycare:{tip:true,route:'bluff'},charity:{tip:true,exposed:true},seniors:{tip:true,route:'proof'}}),
    {confessions:2,bluffs:1,exposed:1,witnesses:3});
});

for (const room of rooms) {
  const {id,paper,prop,proof,backup,claim} = room;
  test(id+': a witness tip, field observation and matching evidence earn a document for pickup',()=>{
    const {file,Inquiry:game,state,testify,restore,item,lines}=play(room);
    assert.equal(game.ask(id,'owner',item(proof)),false);
    assert.equal(game.verdict(file),file.confront);
    testify();
    restore();
    assert.equal(game.pending(file),false);
    state.collected[id].add(proof);
    assert.equal(game.ask(id,'witness',item(proof)),false);
    assert.equal(game.ask(id,'owner',item(proof)),true);
    assert.equal(lines()[0].speaker,file.owner.lines[0].speaker);
    assert.equal(game.pending(file),false);
    restore();
    assert.equal(state.inquiry[id].shown,proof);
    state.observations[id].add(prop);
    assert.equal(game.ask(id,'owner',item(proof)),true);
    restore();
    assert.equal(state.inquiry[id].route,'proof');
    assert.equal(state.collected[id].has(paper),false);
    assert.equal(game.pending(file),true);
    assert.equal(game.pickup(file,item(proof)),false);
    assert.equal(game.pickup(file,item(paper)),true);
    assert.equal(game.pickup(file,item(paper)),false);
    assert.equal(game.pending(file),false);
    restore();
    assert.equal(game.summary().confessions,1);
    assert.equal(game.summary().bluffs,0);
    assert.equal(state.inquiry[id].labFirst,undefined);
    if (id==='daycare') assert.ok(state.firstCase.restored);
    assert.equal(game.ask(id,'owner',item(proof)),false);
  });

  test(id+': a bluff can be abandoned, a false lead changes the reply, an admission contradicts exactly one statement',()=>{
    const {file,Inquiry:game,state,testify,restore,choose,challenge,lines,item}=play(room);
    testify();challenge();choose('red');restore();challenge();
    assert.ok(!lines()[0].actions.some(a=>a.id==='red'));
    choose('bluff');
    assert.equal(lines()[0].leave,'Back out');
    restore();
    assert.equal(game.summary().exposed,0);
    assert.equal(game.summary().bluffs,0);
    challenge();choose('bluff');choose('bluff-driver');
    restore();
    assert.equal(game.summary().bluffs,1);
    assert.equal(state.collected[id].size,0);
    assert.equal(game.pickup(file,item(paper)),true);
    assert.equal(game.statement({source:file,index:1-claim,follow:false}),null);
    assert.equal(game.statement({source:file,index:claim,follow:true}),null);
    assert.ok(game.statement({source:file,index:claim,follow:false}).quote);
    assert.equal(game.verdict(file).length,file.confront.length+1);
  });

  test(id+': a failed bluff survives reload and needs corroboration, with either exhibit selectable last',()=>{
    for(const final of [proof,backup]){
      const {file,Inquiry:game,state,testify,restore,choose,challenge,lines}=play(room);
      testify();challenge();choose('bluff');choose('bluff-decoy');restore();
      assert.equal(game.summary().exposed,1);
      assert.equal(game.summary().confessions,0);
      state.collected[id].add(proof);
      state.observations[id].add(prop);
      challenge();
      assert.ok(!lines()[0].actions.some(a=>a.id==='bluff'));
      choose(proof);
      assert.equal(game.pending(file),false);
      state.collected[id].add(backup);
      challenge();choose(final);restore();
      assert.equal(game.pending(file),true);
      assert.equal(game.summary().exposed,1);
      assert.equal(game.summary().bluffs,0);
      state.collected[id].delete(backup);
      restore();
      assert.equal(game.pending(file),false,'Missing corroboration cannot grant a signed copy');
    }
  });

  test(id+': no unrelated exhibit earns a confession, and lab-first players can still get the quote',()=>{
    const {file,Inquiry:game,state,testify,challenge,choose,restore}=play(room);
    testify();
    state.collected[id]=new Set(file.evidence.map(e=>e.id));
    state.observations[id].add(prop);
    for(const key of state.collected[id]){
      if(key===proof)continue;
      challenge();choose(key);
      assert.equal(game.summary().confessions,0);
    }
    challenge();choose(proof);restore();
    assert.equal(game.summary().confessions,1);
    assert.equal(game.pending(file),false);
    assert.equal(state.inquiry[id].labFirst,true);
    assert.equal(state.collected[id].size,5);
  });
}

test('The lunch cue and its optional follow-up leave the evidence for the player',()=>{
  const {state,lines,testify,restore}=play(rooms[0]);
  testify();
  assert.equal(lines().length,3);
  assert.equal(lines()[0].text,'Listen.');
  assert.equal(lines()[0].listen,true);
  assert.ok(lines()[0].actions.some(a=>a.id==='replay'));
  lines()[2].actions.find(a=>a.id==='juice').run();
  assert.match(lines()[0].text,/pink slip/);
  assert.match(lines()[1].text,/retired/);
  restore();
  assert.ok(state.inquiry.daycare.tip);
  assert.equal(state.collected.daycare.size,0);
  assert.equal(state.observations.daycare.size,0);
  assert.equal(state.firstCase.inspected,false);
});

test('Dual credit needs a signed admission and a filed original',()=>{
  const record={daycare:{tip:true,route:'bluff',labFirst:true}};
  const people={daycare:{owner:true,witness:true}};
  assert.equal(Inquiry.restore(record,{},people).daycare.labFirst,undefined);
  const papers={daycare:new Set(['receipts'])};
  assert.equal(Inquiry.restore(record,papers,people).daycare.labFirst,true);
  delete record.daycare.route;
  assert.equal(Inquiry.restore(record,papers,people).daycare.labFirst,undefined);
});
