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
