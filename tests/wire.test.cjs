const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function desk() {
  const storage = new Map();
  const element = () => ({
    addEventListener() {}, setAttribute() {}, dataset:{},
    classList:{ remove(){},add(){},toggle(){},contains(){return false;} }
  });
  const context = vm.createContext({
    window:{
      addEventListener(){},matchMedia:()=>({matches:true}),
      localStorage:{
        getItem:key=>storage.get(key),
        setItem:(key,value)=>storage.set(key,value),
        removeItem:key=>storage.delete(key)
      }
    },
    document:{body:element(), getElementById:element, addEventListener(){}},
    FirstCaseModel:require('../first-case-model.js')
  });
  for(const name of ['game','wire']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8'),context);
  }
  const api = vm.runInContext('({state, saveGame, serializeSave, sanitizeSave, wire:window.Wire})',context);
  api.storage = storage;
  return api;
}
const pairs = {
  0:['receipts','boat'], 1:['signin','attendance'], 2:['ledger','master-ledger'], edition:2
};

test('New features accept a previous version-one save without grants or spoilers',()=>{
  const {sanitizeSave}=desk();
  const saved = sanitizeSave({version:1,phase:'hq'});
  assert.equal(saved.detective,false);
  assert.equal(saved.wire.edition,undefined);
  assert.equal(Object.values(saved.wire).flat().filter(Boolean).length,0);
  assert.equal(Object.keys(saved.life).length,0);
});
test('A plug can survive without its partner. Unfiled or out-of-slot IDs cannot reveal an ending',()=>{
  const {sanitizeSave}=desk();
  const saved = sanitizeSave({version:1,wire:pairs,collected:{daycare:['receipts','signin'],charity:['ledger']},
    life:{daycare:1,wrong:true,finale:true},detective:'false'});
  assert.equal(saved.wire[0][0],'receipts');
  assert.equal(saved.wire[0][1],null);
  assert.equal(saved.wire.edition,undefined);
  assert.equal(saved.detective,false);
  assert.deepEqual(Object.keys(saved.life),['finale']);
});
test('A completed board and the chosen byline survive a valid reload',()=>{
  const {state,wire,serializeSave,sanitizeSave}=desk();
  state.collected.daycare = new Set(['receipts','signin']);
  state.collected.charity = new Set(['boat','ledger']);
  state.collected.seniors.add('attendance');
  state.finaleFound.add('master-ledger');
  state.wire = pairs;
  assert.equal(wire.ring('boat')[0].speaker,'Timmy');
  const save = serializeSave();
  assert.deepEqual(JSON.parse(JSON.stringify(sanitizeSave(save).wire)),pairs);
  save.wire={...pairs,0:['boat','receipts']};
  assert.equal(sanitizeSave(save).wire.edition,undefined);
});
test('The archive can update trophies without replacing a newer investigation',()=>{
  const {state,storage,saveGame}=desk();
  state.phase='hq';
  state.detective=true;
  saveGame();
  const live = storage.get('nik-david-save');
  state.phase='complete';
  state.finished=true;
  state.life={hq:true,daycare:true,charity:true,seniors:true,finale:true};
  saveGame();
  assert.equal(storage.get('nik-david-save'),live);
  assert.equal(JSON.parse(storage.get('nick-david-last-edition')).phase,'complete');
  const {badges}=JSON.parse(storage.get('nick-david-newsroom-v1'));
  assert.ok(badges.includes('courier') && badges.includes('star'));
});
