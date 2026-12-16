const test = require('node:test');
const assert = require('node:assert/strict');
const model = require('../walk-model.js');
const scenes = require('../walking-scenes.js');

test('A character never takes the center of a playable prop, including after the sedan distraction', () => {
  // NPCs take 8% of the width and have a square 17%-wide sprite, anchored
  // 94% of its height above the mark. All of these spaces use the 16:9 stage.
  const height = 17 * 16/9;
  for (const [name, scene] of Object.entries(scenes)) {
    for (const moved of (name === 'daycare' ? [false,true] : [false])) {
      const people = model.cast(scene,moved);
      for (const [id, [x,y, , ,width]] of Object.entries(scene)) {
        if (!width) continue;
        for (const npc of people) {
          assert.ok(Math.abs(npc.x-x)>4 || y<npc.y-height*.94 || y>npc.y+height*.06,
            `${name} ${npc.role} blocks ${id}`);
        }
      }
      if (moved) {
        const owner = people.find(person=>person.role==='owner');
        const [,y,,,,h] = scene.note;
        assert.ok(y+h/2 < owner.y-height*.94, 'the whole note remains available');
      }
    }
  }
});

test('Every authored trip finishes on the floor and leaves space for the second detective', () => {
  for (const scene of Object.values(scenes)) {
    const cast = model.cast(scene);
    for (const [, ,x,y] of Object.values(scene)) {
      const goal = model.mark({x,y},cast);
      const partner = model.mark(goal,[...cast,{x:goal.x,space:13}]);
      assert.ok(Math.abs(goal.x-partner.x)>=13);
      for (const npc of cast) assert.ok(Math.abs(npc.x-goal.x)>=npc.space);
      for (const from of [{x:8,y:94},{x:93,y:70}]) {
        const route = model.path(from,goal);
        assert.deepEqual(route.at(-1),goal);
        assert.ok(route.every(p=>p.x>=7 && p.x<=94 && p.y>=70 && p.y<=94));
      }
    }
  }
  assert.ok(model.depth(94)>model.depth(70));
});

test('Opposing travel routes separate in depth and brake before the final plant', () => {
  const a={x:45,y:85}, b={x:58,y:92};
  const pass=model.path(a,b,93), cross=model.path(b,a,73);
  assert.equal(pass[5].x,cross[5].x);
  assert.equal(pass[5].y-cross[5].y,20);
  assert.deepEqual(pass.at(-1),b);
  assert.deepEqual(cross.at(-1),a);
  const cruising=model.pace(20,.5,false);
  assert.ok(model.pace(20,.01,false)<cruising);
  assert.ok(model.pace(.15,.5,false)<cruising);
  assert.ok(model.pace(20,.5,true)>cruising);
});

test('Every stance pins the support shoe to the set throughout contact, including the catch step', () => {
  for(const id of ['nik','david']) for(const hurry of [false,true]) {
    for(const [from,to,pass] of [
      [[12,86],[90,71]], [[94,73],[11,90],94], [[37,88],[37,71]], [[47,72],[47,72]],
      [[13,75],[13.4,75]], [[72,72],[44.8,77]]
    ]) {
      const actor={id,x:from[0],y:from[1],facing:-1};
      const goal={x:to[0],y:to[1]};
      const plan=model.footprints(actor,model.path(actor,goal,pass),hurry);
      const {shoes,beats,length}=plan;
      assert.equal(beats.at(-1),length);
      for(let i=0;i<beats.length-1;i++) {
        const span=beats[i+1]-beats[i];
        if(!span) continue;
        const start=model.gait(plan,beats[i]);
        const end=model.gait(plan,beats[i+1]);
        for(const part of [0.1,0.5,0.9]){
          const {feet}=model.gait(plan,beats[i]+span*part);
          assert.deepEqual(feet[1-i%2],shoes[i+1]);
          assert.ok(feet[i%2].lift>0 && feet[i%2].lift<=1);
        }
        for(const [frame,mark] of [[start,shoes[i]],[end,shoes[i+2]]]) {
          assert.ok(model.distance(frame.feet[i%2],mark)<1e-8);
        }
      }
      assert.equal(model.gait(plan,0).drive,0);
      assert.equal(model.gait(plan,length).drive,0);
      assert.ok(shoes.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
    }
  }
});

test('A climb to the desk ends with short steps across the floor', () => {
  const actor={id:'david',x:90,y:88,facing:-1};
  const desk={x:52,y:70};
  const route=model.path(actor,desk);
  const {shoes,beats}=model.footprints(actor,route,false);
  const flat=model.footprints(actor,model.path(actor,{x:desk.x,y:actor.y}),false);
  assert.ok(beats.length>flat.beats.length);
  assert.ok(Math.abs(shoes.at(-3).y-desk.y)<3, 'avoid a steep drop between the last two footprints');
  assert.ok(route.every((p,i)=>!i||p.y<=route[i-1].y));
});
