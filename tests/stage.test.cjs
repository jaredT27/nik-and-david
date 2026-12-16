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
  const walk=model.travelTime(30,false);
  const cruising=model.progress(walk,.51)-model.progress(walk,.50);
  assert.ok(model.progress(walk,.01)<cruising);
  assert.ok(30-model.progress(walk,walk.seconds-.01)<cruising);
  assert.ok(model.travelTime(30,true).seconds<walk.seconds);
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

// Recover the live contact point from the rotated shoe, rather than checking
// only the planned footprint. This catches rotating around the ankle in place.
function planted(foot) {
  const {x,y,angle}=foot, pivot=angle>0 ? 43 : -23;
  return {x:x+pivot*Math.cos(angle)-37*Math.sin(angle),
          y:y+pivot*Math.sin(angle)+37*Math.cos(angle)};
}
test('Rolling heel and toe stay on the floor through a full step, regardless of travel direction or depth',()=>{
  for (const id of ['nik','david']) for (const hurry of [false,true]) {
    for (const [x,y] of [[12,75],[92,90],[49,70],[51,90],[50,83],[57,84]]) {
      const actor={id,x:50,y:83,facing:1};
      const plan=model.footprints(actor,[{x,y}],hurry);
      for (let frame=0;frame<=150;frame++) {
        const t=frame/150;
        const current={id,x:actor.x+(x-actor.x)*t,y:actor.y+(y-actor.y)*t,facing:plan.facing};
        const gait=model.gait(plan,plan.length*t);
        const feet=model.strideFeet(current,gait,hurry);
        const plantedFeet=feet.filter(foot=>foot.lift<1e-8);
        assert.ok(plantedFeet.length>=1);
        for(const foot of plantedFeet) {
          const pivot=foot.angle>0 ? 43 : -23;
          const point=planted(foot);
          assert.ok(Math.abs(point.x-foot.anchor-pivot)<1e-7);
          assert.ok(Math.abs(point.y-foot.ground)<1e-7);
          // Convert back to the painting to check that the same foot stays
          // planted as the actor grows and shrinks on a diagonal.
          const unit=20.4*model.depth(current.y)/444;
          const contact={
            x:current.x+(point.x-pivot-222)*unit*current.facing,
            y:current.y+(point.y-(id==='nik'?414:416))*unit*16/9
          };
          assert.ok(plan.shoes.some(p=>model.distance(contact,p)<1e-7));
        }
        const pose=model.walkPose(gait,id==='nik',hurry);
        assert.ok(Object.values(pose).every(Number.isFinite));
      }
    }
  }
});

test('A pivot transfers support once, never floats, and ends in the opposite idle stance',()=>{
  for(const nick of [true,false]){
    const first=model.turnFeet(0,nick), last=model.turnFeet(1,nick);
    for (const i of [0,1]) assert.equal(first[i].x,444-last[1-i].x);
    let sawLeft=false,sawRight=false;
    for(let frame=0;frame<=100;frame++) {
      const t=frame/100, [left,right]=model.turnFeet(t,nick);
      assert.ok(left.lift<1e-8||right.lift<1e-8);
      if(right.lift>0) {
        sawLeft=true;
        assert.ok(sawRight);
        assert.equal(left.x,last[0].x);
      }
      if(left.lift>0){
        sawRight=true;
        assert.ok(!sawLeft);
        assert.equal(right.x,first[1].x);
      }
      assert.ok(right.x-left.x>=60);
    }
    assert.ok(sawLeft&&sawRight);
    assert.ok(model.turnPose(.23,nick).shift>0 && model.turnPose(.6,nick).shift<0);
    for(const t of [0,1])assert.ok(Object.values(model.turnPose(t,nick)).every(n=>Math.abs(n)<1e-8));
  }
});

test('Travel eases in and out and reaches the mark at the same time at different display rates',()=>{
  for (const length of [0,.001,.6,8,34,92]) for(const hurry of [false,true]) {
    const timing=model.travelTime(length,hurry);
    for (const hz of [24,30,60,120]) {
      let cursor=0;
      for (let frame=0;frame<=Math.ceil(timing.seconds*hz);frame++) {
        const at=model.progress(timing,frame/hz);
        assert.ok(at>=cursor && at<=length);
        cursor=at;
      }
      assert.equal(cursor,length);
    }
  }
});

test('A braking stride and the turn share both ankle positions and the exact same planted boot',()=>{
  for (const id of ['nik','david']) for(const direction of [-1,1]) {
    const nick=id==='nik';
    const actor={id,x:50,y:88,facing:direction}, to={x:50+38*direction,y:70};
    const plan=model.footprints(actor,model.path(actor,to),false,true);
    const footfall=plan.beats.at(-2);
    const dip=model.turnPose(.19,nick,true).dip;
    assert.ok(dip>model.turnPose(0,nick,true).dip && dip>model.turnPose(.45,nick,true).dip);
    const midway=model.gait(plan,footfall+(plan.length-footfall)*.6);
    assert.ok(midway.turn>0&&midway.turn<model.handover);
    const pose=model.gait(plan,plan.length);
    assert.equal(pose.turn,model.handover);
    const from=model.strideFeet({...actor,...to},pose,false);
    const into=model.turnFeet(pose.turn,nick,true);
    for (const key of ['x','y','angle','yaw','lift']) for(const i of [0,1]) {
      assert.ok(Math.abs(from[i][key]-into[i][key])<1e-6);
    }
    for(let n=0;n<=40;n++){
      const t=pose.turn+(1-pose.turn)*n/40;
      const [rear,front]=model.turnFeet(t,nick,true);
      assert.ok(front.x-rear.x>=60);
      assert.ok(front.lift===0 && front.x===into[1].x);
    }
  }
});

test('The hips stay loaded through the swivel and rise gradually after the trailing foot arrives',()=>{
  for(const nick of [false,true]){
    const pose=t=>model.turnPose(t,nick,true);
    for(let n=0;n<=10;n++){
      const t=.22+n*.035;
      assert.ok(pose(t).dip>10);
      assert.ok(pose(t).dip-pose(t+.09).dip<9,'avoid a sudden rise during the transfer');
    }
    assert.equal(model.turnFeet(.86,nick,true)[0].lift,0);
    assert.ok(pose(.86).dip>0);
    assert.equal(pose(1).dip,0);
  }
});

test('The last stride to the daycare desk stays within the reach of the walking legs',()=>{
  for(const id of ['nik','david']) {
    const actor={id,x:90.625,y:87.5,facing:-1};
    const path=model.path(actor,{x:52,y:70});
    const {shoes}=model.footprints(actor,path,false,true);
    const heel=shoes.at(-2), before=shoes.at(-3);
    const span=Math.abs(heel.x-before.x)*444/(20.4*model.depth(heel.y));
    assert.ok(span<185,'a reach past two lower legs causes a split');
    assert.ok(span>90,'the last step should still clear the returning shoe');
  }
});
