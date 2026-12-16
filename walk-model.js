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
  // Camera-space distance. A unit on the vertical axis is only 9/16 as long.
  function distance(a,b) {
    return Math.hypot(a.x - b.x, (a.y - b.y) * 9 / 16);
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
  function pace(remaining,elapsed,hurry) {
    const accelerates = Math.min(1,.16+elapsed/(hurry ? .095 : .175));
    const brakes = Math.min(1,.17+Math.sqrt(remaining/(hurry ? 7 : 12)));
    return (hurry ? 61 : 36)*Math.min(accelerates,brakes);
  }

  // Plan footprints once, in the same coordinates as the furniture. The first
  // and last transfers are half steps. That lets the trailing shoe catch up
  // without dragging the planted shoe back into the standing pose.
  function footprints(actor, path, hurry) {
    const start={x:actor.x,y:actor.y}, end=path.at(-1);
    const facing=Math.sign(end.x-start.x) || actor.facing;
    const nick=actor.id==='nik';
    const points=[start,...path], distances=[0];
    for (let i=1;i<points.length;i++) distances.push(distances[i-1]+distance(points[i-1],points[i]));
    const length=distances.at(-1);
    const incline=Math.min(1,Math.abs(end.y-start.y)*9/16 / (length || 1));
    const spacing=(nick ? 7.25 : 7.7)*(1-.34*incline)*(hurry ? 1.16 : 1)*depth((start.y+end.y)/2);
    const count=Math.max(2,1+Math.round(length/spacing)), step=length/(count-1);
    const anchor=(p,offset)=>({x:p.x+offset*facing*depth(p.y)*20.4/444,y:p.y});
    const front=nick ? 16 : 30, back=nick ? -56 : -52;
    const shoes=[anchor(start,back),anchor(start,front)];
    const beats=[0];
    for(let i=1;i<count-1;i++) {
      const d=i*step;
      const j=distances.findIndex(value=>value>=d);
      const a=points[j-1], b=points[j], t=(d-distances[j-1])/(distances[j]-distances[j-1]);
      shoes.push(anchor({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t},i%2 ? -16 : 0));
      beats.push((i-.5)*step);
    }
    shoes.push(anchor(end,front),anchor(end,back));
    beats.push(length-step*.5,length);
    return {shoes,beats,length,facing};
  }
  function gait(plan,d) {
    const {shoes,beats,length}=plan;
    const last=beats.length-1;
    let i=0;
    while(i<last-1 && beats[i+1]<=d) i++;
    const t=clamp((d-beats[i])/(beats[i+1]-beats[i] || 1),0,1);
    const swing=clamp((t-.045)/.91,0,1);
    const s=swing*swing*(3-2*swing), a=shoes[i], b=shoes[i+2];
    const size=clamp(distance(a,b)/12,.25,1);
    const lift=Math.sin(Math.PI*swing)*size;
    const moving={x:a.x+(b.x-a.x)*s,y:a.y+(b.y-a.y)*s,lift,swing};
    return {steps:i+t,feet:i%2 ? [shoes[i+1],moving] : [moving,shoes[i+1]],
      drive:clamp(Math.min(d,length-d)/Math.min(4,length*.48 || 1),0,1)*Math.min(1,length/7)};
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
  return { ground, route, distance, depth, path, mark, cast, pace, footprints, gait };
})();
if (typeof module !== 'undefined') module.exports = WalkModel;
