/* A trip owns its movement, partner blocking, and interaction callback. */
const WalkScene = (() => {
  const world = document.getElementById('sceneWorld');
  const layer = document.getElementById('actorLayer');
  const status = document.getElementById('walkStatus');
  const marker = document.getElementById('walkMarker');
  const art = typeof StageArt !== 'undefined' ? StageArt : null;
  // Each entrance composes a conversation around the room's focal prop.
  const entrances = {
    hq:      [[35,82,1],[72,87,-1]],
    daycare: [[45,82,-1],[83,91,-1]],
    charity: [[34,85,-1],[54,92,-1]],
    seniors: [[34,86,-1],[78,91,-1]],
    finale:  [[39,86,-1],[61,92,-1]]
  };
  const actors = {};
  let mountedScene = null, frame = 0, timeout = 0, ticket = 0, job = null, locked = false, lastTarget;
  function sceneKey() { return state.phase === 'case' ? ['daycare','charity','seniors'][state.activeCaseIndex] : state.phase; }
  function enabled() { return Boolean(WalkScenes[sceneKey()]); }
  function blocked() { return !enabled() || locked || getActiveDialog() || CaseCinema.active || !document.getElementById('caseTransition').classList.contains('hidden'); }
  function sprite(actor, pose) {
    if (actor.pose === pose) return;
    actor.pose = pose;
    actor.el.style.setProperty('--col', `${(pose % 4) * 100 / 3}%`);
    actor.el.style.setProperty('--row', pose < 4 ? '0%' : '100%');
  }
  function paint(actor) {
    actor.el.style.left = `${actor.x}%`; actor.el.style.top = `${actor.y}%`;
    actor.el.style.setProperty('--depth', WalkModel.depth(actor.y));
    actor.el.style.setProperty('--facing', actor.facing);
    actor.el.style.zIndex = Math.round(actor.y);
  }
  function face(actor, x) {
    if (Math.abs(actor.x - x) <= .1) return;
    const facing=x>actor.x ? 1 : -1;
    if (facing===actor.facing) return;
    actor.facing=facing;
    paint(actor);
    // A listening detective can turn independently of the lead's trip. Never
    // hold up dialogue, input or the next movement waiting for this reaction.
    if (!art?.turn || reducedMotion.matches || locked || actor.el.classList.contains('answering')) return;
    cancelAnimationFrame(actor.pivot);
    const start=performance.now();
    function pivot(now) {
      const t=(now-start)/turnDuration(actor,false);
      if(t>=1 || reducedMotion.matches) {
        actor.el.classList.remove('articulated');
        actor.pivot=0;
      } else {
        art.turn(actor,t);
        actor.pivot=requestAnimationFrame(pivot);
      }
    }
    pivot(start);
  }
  function stop(actor) {
    cancelAnimationFrame(actor.pivot); actor.pivot=0;
    sprite(actor,4);
    actor.el.classList.remove('walking','arrived','articulated','answering','responding','noticing','startled');
  }
  function cancel() {
    globalThis.Life?.cancel();
    ticket++; cancelAnimationFrame(frame); clearTimeout(timeout);
    job = null; locked = false; lastTarget = null;
    layer.classList.remove('scanning-scene','auditing-scene');
    world.classList.remove('approaching','caught','desk-shot','detail-shot');
    marker.hidden = true;
    Object.values(actors).forEach(stop);
    art?.react(null);
    status.textContent = status.dataset.idleMessage || 'Click a person or object. Double-click to hurry.';
  }
  function cast(key) {
    return WalkModel.cast(WalkScenes[key],key === 'daycare' && state.firstCase.distracted);
  }
  function render() {
    const key = sceneKey();
    world.classList.toggle('walkable', enabled());
    world.dataset.walkScene = key;
    if (mountedScene !== key) {
      cancel(); layer.replaceChildren(); mountedScene = key;
      world.classList.remove('owner-at-car');
      world.classList.toggle('taking-calls',key === 'hq');
      if (!enabled()) { art?.render(key); return; }
      for (const [i,id] of ['nik','david'].entries()) {
        const [x,y,facing] = entrances[key][i];
        const el = document.createElement('div'); el.className = `scene-actor actor-${id}`;
        el.setAttribute('aria-hidden','true');
        el.innerHTML = '<div class="actor-shadow"></div><div class="actor-sprite"></div><span class="actor-name"></span>';
        el.querySelector('span').textContent = id === 'nik' ? 'Nick' : 'David';
        layer.appendChild(el); actors[id] = {id,el,x,y,facing};
        sprite(actors[id],4); paint(actors[id]);
      }
      const beam = document.createElement('div'); beam.className = 'scene-scan-beam'; layer.appendChild(beam);
    }
    if (!enabled()) return;
    Object.entries(actors).forEach(([id,a]) => a.el.classList.toggle('selected',id === state.firstCase.agent));
    world.querySelectorAll('[data-item-id]').forEach(el => {
      const t = WalkScenes[key][el.dataset.itemId]; if (!t) return;
      el.style.left = `${t[0]}%`; el.style.top = `${t[1]}%`;
      el.style.width = `${t[4]}%`; el.style.height = `${t[5]}%`;
    });
    const guests = cast(key);
    // Shifty can move while either partner is parked at the sedan, or before
    // a saved scene mounts. Use the same clearance as an ordinary approach.
    const atCar = key === 'daycare' && state.firstCase.distracted;
    if (atCar && !world.classList.contains('owner-at-car')) {
      for (const actor of Object.values(actors)) {
        const other = actor === actors.nik ? actors.david : actors.nik;
        const mark = WalkModel.mark({x:actor.x,y:actor.y}, [...guests,{x:other.x,space:13}], -1);
        actor.x = mark.x;
        paint(actor);
      }
    }
    world.classList.toggle('owner-at-car', atCar);
    world.classList.toggle('owner-signed', atCar && !!state.inquiry?.daycare?.route);
    for (const {role,x,y} of guests) {
      const npc = world.querySelector(`.npc-${role}`); if (!npc) continue;
      npc.style.left = `${x}%`; npc.style.top = `${y}%`;
      if (key==='daycare' && role==='owner' && state.firstCase.distracted) {
        npc.style.setProperty('--sedan-x',`${x}%`);
        npc.style.setProperty('--sedan-y',`${y}%`);
      }
      npc.style.zIndex = Math.round(y);
    }
    art?.render(key);
    globalThis.Life?.mount(key,actors,face);
  }
  function turnDuration(actor,hurry) {
    return hurry ? 152 : actor.id==='nik' ? 320 : 374;
  }
  function trip(actor, to, passingLane, passingX) {
    const path=WalkModel.path(actor,to,passingLane,passingX);
    const length=path.reduce((sum,p,i)=>sum+WalkModel.distance(i ? path[i-1] : actor,p),0);
    return {actor, path, length, remaining:length, startFacing:actor.facing, plant:0};
  }
  function move(route,hurry,lead,elapsed) {
    const {actor,path}=route;
    if (!path.length) return;
    if (!route.plan) {
      route.plan=WalkModel.footprints(actor,path,hurry,route.turnOnArrival);
      route.timing=WalkModel.travelTime(route.length,hurry,route.plan.beats.length-1,actor.id==='nik',route.plan.reverse);
    }
    actor.facing=route.plan.facing;
    // Turning on the spot must not consume path distance. Translating the
    // actor while playing a stationary pivot makes both boots skid.
    const pivot=route.startFacing!==actor.facing && art?.turn ? turnDuration(actor,hurry)/1000 : 0;
    if (!reducedMotion.matches && elapsed<pivot) {
      paint(actor);
      actor.el.classList.add('walking');
      art.turn(actor,elapsed/pivot);
      return;
    }
    const traveled=reducedMotion.matches ? route.length : WalkModel.progress(route.timing,elapsed-pivot);
    let distance=Math.max(0,traveled-(route.length-route.remaining));
    while (path.length) {
      const p=path[0], length=WalkModel.distance(actor,p);
      if (distance<length && traveled<route.length) {
        const ratio=distance/length;
        actor.x+=(p.x-actor.x)*ratio;
        actor.y+=(p.y-actor.y)*ratio;
        break;
      }
      actor.x=p.x; actor.y=p.y; distance-=length;
      path.shift();
    }
    route.remaining=route.length-traveled;
    paint(actor);
    const gait=WalkModel.gait(route.plan,traveled);
    // The front edge touches down just before the weight crosses its mark.
    const plant=Math.floor(gait.steps+.05);
    if (lead && route.plant!==plant && !reducedMotion.matches) {
      route.plant=plant;
      if (typeof CustomEvent!=='undefined') world.dispatchEvent(new CustomEvent('nik-step',{detail:{agent:actor.id,hurry,scene:mountedScene}}));
    }
    if (!path.length) {
      if (route.plan.reverse && !reducedMotion.matches) {
        actor.facing=-actor.facing;
        paint(actor);
        route.turn=WalkModel.handover;
        art.turn(actor,route.turn,true);
      } else stop(actor);
      return;
    }
    actor.el.classList.add('walking');
    if (!art?.stride?.(actor,gait.steps,hurry,gait)) sprite(actor,Math.floor(gait.steps*2)%4);
  }
  function travel(target, label, done, hurry = false, pose = 5, faceX = target.x, prop = null, onContact = null) {
    if (blocked()) return;
    cancel();
    world.classList.remove('taking-calls');
    const id = ticket, startScene = sceneKey(), actor = actors[state.firstCase.agent];
    if (!actor) { onContact?.(); done?.(); return; }
    const partner = actors[actor.id === 'nik' ? 'david' : 'nik'];
    const pickup = actor.id==='david' && prop==='receipts' && pose===5;
    const others = cast(startScene);
    const to = WalkModel.mark(target,others,target.x > faceX ? 1 : -1);
    let lead = trip(actor,to);
    // Make room with a short lead-in, or trail the lead detective by a beat.
    const gap = partner.x - to.x;
    const side = Math.sign(gap) || (to.x < 50 ? 1 : -1);
    const follows = Math.abs(gap) < 12 || (done && Math.abs(gap) > 39 && lead.length > Math.abs(gap)-28);
    let companion = null, crossing = false;
    if (follows) {
      const preferred = {x:Math.min(92,Math.max(8,to.x+side*16)), y:89};
      const otherMark = WalkModel.mark(preferred,[...others,{x:to.x,space:13}],side);
      crossing = (actor.x-partner.x)*(to.x-otherMark.x)<0;
      companion = trip(partner,otherMark,crossing ? 93 : undefined);
      if (crossing) lead = trip(actor,to,73);
    } else {
      // When passing a stationary partner, take the downstage side so the
      // detective selected by the player stays visible.
      if ((actor.x-partner.x)*(to.x-partner.x)<0) lead=trip(actor,to,94,partner.x);
      face(partner,to.x);
    }
    lead.turnOnArrival=!!(done && art?.turn && Math.abs(faceX-to.x)>.1 &&
      Math.sign(to.x-actor.x)===-Math.sign(faceX-to.x));
    if (done && !reducedMotion.matches && !hurry) {
      world.style.setProperty('--push-x',`${(50-to.x)*.048}%`);
      world.style.setProperty('--push-y',`${(50-(to.y-16))*.048}%`);
      world.classList.add('approaching');
      // Keep the hand, object and face together as the last steps slow down.
      const targetY=WalkScenes[startScene][prop]?.[1] ?? to.y;
      const centerX=to.x*.6+faceX*.4, centerY=(to.y-14)*.7+targetY*.3;
      world.style.setProperty('--detail-x',`${(50-centerX)*.235}%`);
      world.style.setProperty('--detail-y',`${(50-centerY)*.235}%`);
    }
    job = { hurry }; lastTarget = prop;
    status.textContent = `${actor.id === 'nik' ? 'Nick' : 'David'} → ${label}`;
    marker.style.left = `${to.x}%`; marker.style.top = `${to.y}%`; marker.hidden = false;
    let previous = performance.now(), elapsed = 0;
    const invalid = () => startScene !== sceneKey() || !enabled() || getActiveDialog() || CaseCinema.active;
    function arrive() {
      marker.hidden = true;
      const fromFacing=actor.facing;
      face(partner,actor.x);
      const direction = Math.abs(actor.x-faceX)>.1 ? Math.sign(faceX-actor.x) : fromFacing;
      const turning=fromFacing!==direction && !!art?.turn && !hurry;
      const pivotMs=turning ? turnDuration(actor,false) : 0;
      const actionMs=pickup ? 1170 : pose===7 ? 270 : onContact ? 660 : 435;
      const duration=!done || reducedMotion.matches ? 0 : hurry ? 135 : pivotMs+actionMs;
      if (done) actor.el.classList.add('arrived');
      status.textContent = done ? `${prop==='hotline' ? 'Answering' : pose===7 ? 'Talking to' : 'Examining'} ${label}…` : status.dataset.idleMessage;
      function complete() {
        if (id !== ticket) return;
        if (invalid()) { cancel(); return; }
        if(globalThis.Life?.active){Life.cancel();stop(partner);}
        stop(actor); partner.el.classList.remove('responding','startled','noticing'); face(actor,faceX); job = null;
        world.classList.remove('approaching','caught','desk-shot','detail-shot');
        if (prop === 'hotline') actor.el.classList.add('answering');
        done?.();
      }
      if (!duration || hurry || !art) {
        if(done) { art?.react(prop); onContact?.(); }
        face(actor,faceX); sprite(actor,done ? pose : 4);
        timeout=setTimeout(complete,duration);
        return;
      }
      const started=performance.now();
      let touched=false;
      function reach(now) {
        if (id !== ticket) return;
        if (invalid()) { cancel(); return; }
        const time=now-started;
        actor.facing=direction;
        paint(actor);
        if (time<pivotMs && !reducedMotion.matches) {
          art.turn(actor,time/pivotMs);
          frame=requestAnimationFrame(reach);
          return;
        }
        const beat=Math.min(1,(time-pivotMs)/actionMs);
        if (!touched && (pickup || beat>=.54 || reducedMotion.matches)) {
          touched=true; art?.react(prop);
          if(onContact && prop?.startsWith('gag-')) globalThis.Life?.start(prop,actor,partner);
          onContact?.();
        }
        const fallout=globalThis.Life?.active && (time-pivotMs-actionMs*.54)/1640;
        if(reducedMotion.matches || (globalThis.Life?.active ? fallout>=1 : beat>=1)){ complete();return; }
        if (pickup) {
          // Her eyes follow the page first. Nick catches on a beat later.
          if (!state.firstCase.distracted && beat>=.57) world.classList.add('caught');
          if (beat>=.73) partner.el.classList.add('responding');
        } else if (beat>=(prop==='gag-fog' ? .71 : .59) && pose!==7) {
          partner.el.classList.add(prop?.startsWith('gag-') ? 'startled' : 'noticing');
        }
        if (beat<1 && !art?.reach?.(actor,pose,beat,prop)) sprite(actor,pose);
        if(globalThis.Life?.active) Life.frame(fallout);
        frame=requestAnimationFrame(reach);
      }
      reach(started);
    }
    function tick(now) {
      if (id !== ticket) return;
      if (invalid()) { cancel(); return; }
      const dt = Math.min(.08,Math.max(0,(now-previous)/1000)); previous = now; elapsed += dt;
      const delay = reducedMotion.matches || hurry ? 0 : crossing ? .11 : .16;
      const advance = (route,wait,pace,primary) => {
        if (elapsed<wait || !route.path.length) return;
        move(route,hurry,primary,Math.max(0,elapsed-wait)*pace);
      };
      if (lead.turn) {
        // Finish the same turn on the final mark while the companion is
        // still free to catch up. The callback remains owned by this trip.
        lead.turn+=dt*1000/(turnDuration(actor,false)+110);
        if(lead.turn>=1 || reducedMotion.matches) {
          lead.turn=0;
          stop(actor);
        } else art.turn(actor,lead.turn,true);
      } else advance(lead, crossing ? delay : 0,1,true);
      if (pickup && !hurry && !reducedMotion.matches && lead.remaining<28) world.classList.add('desk-shot');
      else if (done && !hurry && !reducedMotion.matches && pose!==7 && lead.remaining<16) world.classList.add('detail-shot');
      if (companion) {
        const pace = Math.min(1.28,Math.max(.86,companion.length/Math.max(lead.length,10)));
        advance(companion,crossing?0:delay,pace,false);
      }
      if (lead.path.length || lead.turn || companion?.path.length) frame = requestAnimationFrame(tick);
      else arrive();
    }
    frame = requestAnimationFrame(tick);
  }
  function approach(id, done, hurry, onContact) {
    if (!enabled()) { onContact?.(); done(); return; }
    const key = sceneKey(), t = WalkScenes[key][id]; if (!t) { onContact?.(); done(); return; }
    const movedOwner = key === 'daycare' && id === 'owner' && state.firstCase.distracted;
    const chat = id === 'owner' || id === 'witness';
    const ready = typeof FirstCase!=='undefined' && id==='receipts' && FirstCase.armed ||
      typeof Adventure!=='undefined' && Adventure.armed && AdventureModel.puzzles[key]?.id===id;
    const pose = chat || id==='hotline' ? 7 : ready || (state.firstCase.agent === 'nik' && t[1]<46) ? 6 : 5;
    // Inspection needs a palm on the desk. For a scan David stands farther
    // back, leaving a clear path between the lens and the ink.
    const pickup = id==='receipts' && state.firstCase.agent==='david' && !ready;
    // At arm's length from the actual painted prop. The scanner keeps its
    // wider marks so the beam and the reader's hand both stay visible.
    const close={
      'gag-squeak':[44.8,77], 'gag-jar':[55,72], 'gag-fog':[88,78],
      'gag-sedan':[87,81], 'gag-crayons':[57,74], 'gag-candy':[87,72],
      'gag-bingo':[39,70], 'gag-juice':[19,74], boat:[43,72], ledger:[48,73],
      receipts:[50,74], signin:[45,70], 'secret-lair':[41,70], medicare:[46,70]
    }[id];
    const destination = pickup ? {x:52,y:70} : close && !ready ? {x:close[0],y:close[1]} : {x:movedOwner ? 69:t[2],y:t[3]};
    travel(destination,t[6],done,hurry,pose,movedOwner?81:t[0],id,onContact);
  }
  function speaker(target) {
    if (!enabled() || !target || !actors.nik || job || locked) return;
    const person = cast(mountedScene).find(p => target === '.npc-'+p.role);
    const speaking = Object.values(actors).find(a=>target === '.actor-'+a.id);
    const listener = cast(mountedScene).find(p=>lastTarget === p.role);
    for (const actor of Object.values(actors)) {
      if (person || speaking) {
        const partner = actors[actor.id === 'nik' ? 'david' : 'nik'];
        face(actor,actor.el.classList.contains('answering') ? 49 : person?.x ?? (speaking === actor ? listener?.x ?? partner.x : speaking.x));
      }
    }
  }
  function listen(active) {
    const nick = actors.nik;
    if (!nick || (!active && !nick.el.classList.contains('listening'))) return;
    nick.el.classList.toggle('listening',active);
    if (active) face(nick,46);
    sprite(nick,active ? 7 : 4);
  }
  function scan(done, effect = 'scanning-scene') {
    const source = WalkScenes[sceneKey()]?.[lastTarget];
    cancel(); locked = true; const id = ticket, startScene = sceneKey();
    const david = actors.david; sprite(david,6); face(david,source?.[0] ?? 57);
    art?.scan?.(david,source,effect);
    layer.classList.add(effect); status.textContent = effect === 'scanning-scene' ? 'David · ultraviolet scan in progress…' : 'David · cross-checking the records…';
    timeout = setTimeout(() => {
      if (id !== ticket) return;
      if (startScene !== sceneKey() || !enabled()) { cancel(); return; }
      locked = false; layer.classList.remove('scanning-scene', 'auditing-scene'); sprite(david,4);
      status.textContent = 'Records checked. Ready to file the evidence.'; done();
    }, reducedMotion.matches ? 0 : 1700);
  }
  world.addEventListener('click', event => {
    if (event.target.closest('button') || blocked()) return;
    const r = world.getBoundingClientRect(); const x=(event.clientX-r.left)/r.width*100,y=(event.clientY-r.top)/r.height*100;
    if (y < 70) return;
    travel(WalkModel.ground(x,y),'the floor',null,event.detail>1);
  });
  document.addEventListener('keydown',event => {
    if (blocked() || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Escape') cancel();
  });
  document.addEventListener('visibilitychange',() => { if (document.hidden) cancel(); });
  return { enabled, sceneKey, render, approach, scan, cancel, speaker, listen, get moving(){return Boolean(job);}, get busy(){return locked;}, reset(){cancel();mountedScene=null;layer.replaceChildren();} };
})();
