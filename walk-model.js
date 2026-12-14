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
      const line=from.y*u + to.y*t;
      points.push({x:from.x*u+to.x*t,y:line+bow*3*u*t*(lane-line)});
    }
    return [...points,to];
  }
  function pace(remaining,elapsed,hurry) {
    const accelerates = Math.min(1,.32+elapsed/(hurry ? .08 : .135));
    const brakes = Math.min(1,.2+Math.sqrt(remaining/7));
    return (hurry ? 61 : 36)*Math.min(accelerates,brakes);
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
  return { ground, route, distance, depth, path, mark, cast, pace };
})();
if (typeof module !== 'undefined') module.exports = WalkModel;
