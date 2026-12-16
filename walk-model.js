/* The pavement is a safe horizontal lane; approach legs lead up to each prop. */
const WalkModel = (() => {
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  function ground(x, y) { return { x: clamp(x, 8, 94), y: clamp(y, 78, 94) }; }
  function route(from, to) {
    if (Math.abs(from.x - to.x) < 3) return [to];
    const lane = Math.max(82, from.y, to.y);
    return [{ x: from.x, y: lane }, { x: to.x, y: lane }, to].filter((p, i, a) => {
      const prev = i ? a[i - 1] : from;
      return Math.hypot(p.x - prev.x, p.y - prev.y) > .2;
    });
  }
  // Distance on the pavement. Perspective shortens an upstage stride on
  // screen, but that step still takes time and has to fit between the legs.
  function distance(a,b) {
    return Math.hypot(a.x-b.x, (a.y-b.y)*1.12);
  }
  function depth(y) { return clamp(.77 + (y - 65) * .013, .75, 1.17); }
  function cast(scene, atSedan=false) {
    return ['owner','witness'].flatMap(role => {
      const point = scene[role];
      if (!point) return [];
      // Step down as well as sideways to clear the whole cubby-note hit area.
      const moved = role === 'owner' && atSedan;
      return [{role,x:moved ? 81 : point[0],y:moved ? 79 : point[1],space:role==='witness'?12:11}];
    });
  }

  // Travel on an arc out from the furniture and back in. Avoid a right-angle
  // turn at the edge of the open floor on every approach to a neighbouring prop.
  function path(from, to, passingLane, passingX) {
    const across = Math.abs(to.x - from.x);
    if (passingLane !== undefined && across >= 5) {
      // Two distinct arcs let the partners pass at different depths. Keep
      // their horizontal travel monotone, including on a change of direction.
      const route = [];
      const split=passingX===undefined ? .5 : clamp((passingX-from.x)/(to.x-from.x),.1,.9);
      for (let i=1; i<12; i++) {
        const t=i<=6 ? split*i/6 : split+(1-split)*(i-6)/6;
        const end=i>6?to:from;
        route.push({x:from.x+(to.x-from.x)*t,y:passingLane+(end.y-passingLane)*(i/6-1)**2});
      }
      return [...route,to];
    }
    if (across < 6 || Math.min(from.y,to.y) >= 78) return [to];
    const lane = Math.max(78, from.y, to.y);
    const bow = Math.min(1, across / 15);
    const points = [];
    for (let n=1; n<10; n++) {
      const t=n/10, u=1-t;
      // Distribute a climb through the middle steps. Arrive almost parallel
      // to the furniture so the final planted leg needn't span two depths.
      const climb=t*t*(3-2*t);
      const line=from.y+(to.y-from.y)*climb;
      const detour=lane-Math.max(from.y,to.y);
      points.push({x:from.x*u+to.x*t,y:line+bow*16*u*u*t*t*detour});
    }
    return [...points,to];
  }
  function smooth(t) {
    const x=clamp(t,0,1);
    return x*x*(3-2*x);
  }
  // Integrate a trapezoidal speed profile analytically. A low frame rate
  // can no longer change which step carries the character into a turn.
  function travelTime(length,hurry,steps=0,nick=false,reverse=false) {
    // Preserve time on the load-bearing leg when a diagonal or short path
    // needs smaller footprints. A double-click still runs at full speed.
    const secondsPerStep=nick ? .287 : .362;
    const cruise=hurry ? 59 : steps
      ? clamp(length/(Math.max(1,steps-1)*secondsPerStep),19,nick?30:26)
      : 28;
    const scale=Math.min(1,Math.sqrt(length/(hurry ? 11 : 10)));
    const launch=scale*(hurry ? .095 : .19), brake=scale*(hurry ? .17 : reverse ? .43 : .31);
    const seconds=Math.max(length/cruise+(launch+brake)/2,launch+brake);
    return {length,launch,brake,seconds,speed:length/(seconds-(launch+brake)/2 || 1)};
  }
  // Leave room for the returning shoe next to the planted heel. On a
  // standing turn the same two marks are visited in the opposite order.
  function brakingFoot(nick) { return nick ? 50 : 42; }
  function progress(timing, elapsed) {
    const {length,launch,brake,seconds,speed}=timing;
    if (elapsed>=seconds) return length;
    if (elapsed<=0) return 0;
    if (elapsed<launch) return speed*elapsed*elapsed/(2*launch);
    const remaining=seconds-elapsed;
    if (remaining<brake) return length-speed*remaining*remaining/(2*brake);
    return speed*(elapsed-launch/2);
  }
  // The turn is drawn facing the new direction. The outside foot brakes
  // the old motion, the inside foot steps around, then takes the weight.
  function turnPose(t,nick,moving=false) {
    if(moving) {
      // The lead heel has just landed. Keep driving over it, then catch the
      // body on the other leg as it steps around. Never pass through idle.
      const load=smooth(t/.27)-smooth((t-.27)/.38);
      const catchStep=smooth((t-.39)/.32)-smooth((t-.71)/.29);
      const coast=1-smooth(t/.30);
      // Keep the knees flexed through the swivel. A full rise between
      // these landings would launch the hips while one shoe is still out.
      const compress=smooth(t/.29);
      const recover=smooth((t-.29)/.33);
      const receive=smooth((t-.58)/.18);
      const stand=smooth((t-.76)/.24);
      return {
        shift:-13*coast-(nick?25:29)*load+21*catchStep,
        dip:(11+21*compress-19*recover+6*receive-19*stand)*(nick?.91:1),
        lean:.026*coast-.052*load+.065*catchStep
      };
    }
    const load=smooth(t/.26)-smooth((t-.26)/.32);
    const catchStep=smooth((t-.39)/.24)-smooth((t-.63)/.37);
    const settle=smooth((t-.71)/.13)-smooth((t-.84)/.16);
    const rise=Math.sin(Math.PI*smooth((t-.24)/.33));
    return {
      shift:(nick?27:25)*load-(nick?24:23)*catchStep+5*settle,
      dip:(nick?18:22)*load-11*rise+16*catchStep-4*settle,
      lean:-.035*load+.082*catchStep-.016*settle
    };
  }

  // Plan footprints once, in the same coordinates as the furniture. The first
  // and last transfers are half steps. That lets the trailing shoe catch up
  // without dragging the planted shoe back into the standing pose.
  function footprints(actor, path, hurry, turnOnArrival=false) {
    const start={x:actor.x,y:actor.y}, end=path.at(-1);
    const facing=Math.sign(end.x-start.x) || actor.facing;
    const nick=actor.id==='nik';
    const points=[start,...path], distances=[0];
    for (let i=1;i<points.length;i++) distances.push(distances[i-1]+distance(points[i-1],points[i]));
    const length=distances.at(-1);
    const incline=Math.min(1,Math.abs(end.y-start.y)/(length || 1));
    const spacing=(nick ? 7.45 : 8.25)*(1-.40*incline)*(hurry ? 1.16 : 1)*depth((start.y+end.y)/2);
    // Finish on the matching side of the idle drawing. On a tiny shuffle
    // the forward foot simply leads, with no attempt to cross the legs.
    const shuffle=length<spacing*1.25;
    const reverse=turnOnArrival && !hurry && !shuffle;
    const count=shuffle ? 2 : 1+2*Math.max(1,Math.round(length/(spacing*2)),Math.ceil(Math.abs(end.y-start.y)/12)), step=length/(count-1);
    const anchor=(p,offset)=>({x:p.x+offset*facing*depth(p.y)*20.4/444,y:p.y});
    const front=nick ? 16 : 30, back=nick ? -56 : -52;
    const shoes=shuffle ? [anchor(start,front),anchor(start,back)] : [anchor(start,back),anchor(start,front)];
    const beats=[0];
    for(let i=1;i<count-1;i++) {
      // Distribute the reach to the braking heel over the preceding
      // strides. Without this the last footprint can be half a leg too far
      // ahead, straightening the knee before the heel meets the floor.
      const advance=reverse ? .38*(i/(count-2))**2 : 0;
      const d=(i+advance)*step;
      const j=distances.findIndex(value=>value>=d);
      const a=points[j-1], b=points[j], t=(d-distances[j-1])/(distances[j]-distances[j-1]);
      shoes.push(anchor({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t},i%2 ? -14 : 0));
      beats.push((i-.5+advance*.65)*step);
    }
    shoes.push(anchor(end,reverse ? brakingFoot(nick) : front),anchor(end,reverse ? -front : back));
    beats.push(length-step*(reverse ? .31 : .5),length);
    return {shoes,beats,length,facing,shuffle,incline,reverse};
  }
  const handover=.56;
  function gait(plan,d) {
    const {shoes,beats,length}=plan;
    const last=beats.length-1;
    let i=0;
    while(i<last-1 && beats[i+1]<=d) i++;
    const fraction=clamp((d-beats[i])/(beats[i+1]-beats[i] || 1),0,1);
    // Under braking the body covers the last half-step with quadratically
    // less distance per frame. Give the free leg the whole time to catch up.
    const lastStep=i===last-1;
    const t=lastStep ? .2*fraction+.8*(1-Math.sqrt(1-fraction)) : fraction;
    const swing=clamp((t-.045)/.905,0,1);
    // A long passing arc. Start unfolding the knee early, coast through
    // the middle, then brake longer than we spent pushing off.
    const s=swing<.19 ? swing*swing/(2*.19*.81) :
      swing>.81 ? 1-(1-swing)**2/(2*.19*.81) : (swing-.095)/.81;
    const a=shoes[i], b=shoes[i+2];
    const size=clamp(distance(a,b)/12,plan.reverse&&lastStep ? .64 : .25,1);
    // The heel clears first. Let the knee crest before the ankle descends
    // into a brief double-support window with both soles on the ground.
    const lift=Math.sin(Math.PI*swing)*size;
    const moving={x:a.x+(b.x-a.x)*s,y:a.y+(b.y-a.y)*s,lift,swing};
    return {steps:i+t,feet:i%2 ? [shoes[i+1],moving] : [moving,shoes[i+1]],shuffle:plan.shuffle,incline:plan.incline,
      turn:plan.reverse && lastStep ? t*handover : null,
      takeoff:smooth(t/.45)*(1-smooth((t-.45)/.55))*(i===0?Math.min(1,length/6):0),
      braking:smooth((d-length+9)/9)*(lastStep ? 1-smooth((t-.21)/.78) : 1),
      drive:clamp(Math.min(d,length-d)/Math.min(4,length*.48 || 1),0,1)*Math.min(1,length/7)};
  }
  function walkPose(gait,nick,hurry) {
    const {steps,drive,braking,takeoff}=gait;
    const beat=steps%1, sway=Math.cos(Math.PI*(steps-.12));
    // Roll onto the heel, then hold a bent knee through mid-stance. David
    // spends longer over his shoe. Nick is already up on the ball of his.
    const low=nick ? .21 : .28, release=nick ? .32 : .44;
    const load=smooth((beat+.11)/(low+.11))-smooth((beat-release)/.36)
      +smooth((beat-.89)/(low+.11));
    const advance=Math.sin((beat-.20)*Math.PI*2);
    return {
      shift:((nick ? 6 : 8)*sway+6*advance)*drive-9*takeoff+12*braking,
      dip:((nick?26:28)*load-(hurry?16:nick?11:6))*drive+10*takeoff+12*braking,
      lean:((hurry?.117:nick?.057:.038)+.046*load)*drive+.046*takeoff-.095*braking
    };
  }
  // Both shoes retain their contact during roll. Advance the ankle around
  // the toe on push-off and lower it around the heel on landing.
  function sole(x,ground,angle,lift) {
    const pivot=angle>0 ? 43 : -23;
    const c=Math.cos(angle),s=Math.sin(angle);
    return {x:x+pivot*(1-c)+37*s,y:ground-37*c-pivot*s-lift,angle,ground,anchor:x,lift};
  }
  function strideFeet(actor,gait,hurry) {
    const nick=actor.id==='nik';
    const scale=444/(20.4*depth(actor.y)), beat=gait.steps%1;
    const feet=gait.feet.map(foot=>{
      const x=222+(foot.x-actor.x)*scale*actor.facing;
      const ground=(nick?414:416)+(foot.y-actor.y)*scale*9/16;
      const swing=foot.swing;
      const support=swing===undefined;
      const push=support ? (gait.turn===null ? smooth((beat-.68)/.32) : 0) : 1-smooth(swing/.41);
      const land=support ? 1-smooth(beat/.17) : smooth((swing-.69)/.31);
      const angle=(.49*push-.20*land)*gait.drive+(support ? 0 : foot.lift*(.18+.36*Math.cos(Math.PI*swing)));
      const lift=(foot.lift || 0)*(hurry ? 57 : nick ? 49 : 46)*(1-.44*gait.incline);
      const placed=sole(x,ground,angle,lift);
      placed.support=support;
      return placed;
    });
    if(gait.turn!==null) {
      // Reflect into the upcoming pivot's canvas, preserving the exact
      // world position of the planted heel even as the camera changes.
      return feet.reverse().map((f,i)=>({...f,x:444-f.x,anchor:444-f.anchor,angle:-f.angle,
        yaw:i ? 2*smooth((gait.turn-.09)/.39)-1 : -1}));
    }
    return gait.shuffle ? feet.reverse() : feet;
  }
  function turnFeet(t,nick,moving=false) {
    const back=nick ? 166 : 170, front=nick ? 238 : 252;
    const ground=nick ? 414 : 416;
    // The outside shoe remains pinned until the inside heel has landed.
    // Keep the swinging shoe out of the pavement on the way round.
    const a=smooth((t-.17)/.37), b=smooth((t-.57)/(moving?.28:.34));
    const step=(start,end,u,side)=>{
      const arc=u>0&&u<1 ? Math.sin(Math.PI*u) : 0;
      const foot=sole(start+(end-start)*u+side*arc*(moving?9:12), ground,
        side*arc*.17*Math.cos(Math.PI*u),arc*(nick?29:24)*(moving?.76:1));
      foot.yaw=side>0 ? u : u-1;
      return foot;
    };
    return moving ? [step(222-brakingFoot(nick),back,b,-1),step(444-back,front,1,1)]
      : [step(444-front,back,a,-1),step(444-back,front,b,1)];
  }
  // Reserve actual standing room. A small step to the side is preferable to
  // stopping directly in front of a witness or covering the second detective.
  function mark(to, occupied, preferredDirection=1) {
    const clear = x => occupied.every(p => Math.abs(p.x-x) >= (p.space || 11));
    if (clear(to.x)) return to;
    for (let step=1;step<=88;step++) {
      for (const direction of [preferredDirection,-preferredDirection]) {
        const x=to.x+direction*step;
        if (x>=7 && x<=93 && clear(x)) return {x,y:to.y};
      }
    }
    return to;
  }
  return { ground, route, distance, depth, path, mark, cast, travelTime, progress,
    footprints, gait, turnPose, turnFeet, walkPose, strideFeet, handover };
})();
if (typeof module !== 'undefined') module.exports = WalkModel;
