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
      const t=(now-start)/184;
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
    for (const {role,x,y} of cast(key)) {
      const npc = world.querySelector(`.npc-${role}`); if (!npc) continue;
      npc.style.left = `${x}%`; npc.style.top = `${y}%`;
      if (key==='daycare' && role==='owner' && state.firstCase.distracted) {
        npc.style.setProperty('--sedan-x',`${x}%`);
        npc.style.setProperty('--sedan-y',`${y}%`);
      }
      npc.style.zIndex = Math.round(y);
    }
    art?.render(key);
  }
  function trip(actor, to, passingLane, passingX) {
    const path = WalkModel.path(actor,to,passingLane,passingX);
    const length = path.reduce((sum,p,i)=>sum+WalkModel.distance(i ? path[i-1] : actor,p),0);
    return { actor, path, length, remaining:length, startFacing:actor.facing, plant:0 };
  }
  function move(route, distance, hurry, lead, elapsed) {
    const {actor,path} = route;
    if (!path.length) return;
    if (!route.plan || route.hurry!==hurry) {
      route.plan=WalkModel.footprints(actor,path,hurry);
      route.hurry=hurry;
    }
    actor.facing=route.plan.facing;
    while (path.length && distance > 0) {
      const p = path[0], dx = p.x - actor.x, length = WalkModel.distance(actor,p);
      const step = Math.min(distance,length), ratio = length ? step/length : 1;
      actor.x += dx*ratio; actor.y += (p.y-actor.y)*ratio;
      distance -= step; route.remaining = Math.max(0,route.remaining-step);
      if (length <= step + .001) path.shift();
    }
    paint(actor);
    if (!path.length) { stop(actor); return; }
    actor.el.classList.add('walking');
    const gait=WalkModel.gait(route.plan,route.plan.length-route.remaining);
    const stride=gait.steps;
    const pivot=elapsed/(hurry ? .085 : .144);
    if(route.startFacing!==actor.facing && pivot<1 && art?.turn?.(actor,pivot)) return;
    if (lead && route.plant !== Math.floor(stride+.055)) {
      route.plant = Math.floor(stride+.055);
      if (typeof CustomEvent !== 'undefined') world.dispatchEvent(new CustomEvent('nik-step',{detail:{agent:actor.id,hurry,scene:mountedScene}}));
    }
    if (!art?.stride?.(actor,stride,hurry,gait)) sprite(actor,Math.floor(stride*2)%4);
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
      const duration = !done || reducedMotion.matches ? 0 : hurry ? 135 :
        pickup ? (fromFacing!==direction ? 1370 : 1170) : pose===7 ? 270 : onContact ? 660 : 435;
      if (done) actor.el.classList.add('arrived');
      status.textContent = done ? `${prop==='hotline' ? 'Answering' : pose===7 ? 'Talking to' : 'Examining'} ${label}…` : status.dataset.idleMessage;
      function complete() {
        if (id !== ticket) return;
        if (invalid()) { cancel(); return; }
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
        const t=Math.min(1,(now-started)/duration);
        if (!touched && (pickup || t>=.54 || reducedMotion.matches)) {
          touched=true; art?.react(prop); onContact?.();
        }
        if (t>=1 || reducedMotion.matches) { complete(); return; }
        actor.facing = direction;
        paint(actor);
        // Give the pivot more screen time without shifting the grip or
        // splitting the witnesses' cues from the animation clock.
        const beat = pickup && fromFacing!==direction
          ? (t<.30 ? t*.22/.30 : .22+(t-.30)*.78/.70)
          : lead.pivot && t<.54 ? t+lead.pivot*.32*(1-t/.54) : t;
        if (pickup) {
          // Her eyes follow the page first. Nick catches on a beat later.
          if (!state.firstCase.distracted && beat>=.57) world.classList.add('caught');
          if (beat>=.73) partner.el.classList.add('responding');
        } else if (beat>=(prop==='gag-fog' ? .71 : .59) && pose!==7) {
          partner.el.classList.add(prop?.startsWith('gag-') ? 'startled' : 'noticing');
        }
        if (!art?.reach?.(actor,pose,beat,fromFacing!==direction,prop)) sprite(actor,pose);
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
        const step = reducedMotion.matches ? 1000 : dt*pace*WalkModel.pace(route.remaining,elapsed-wait,hurry);
        move(route,step,hurry,primary,elapsed-wait);
      };
      advance(lead, crossing ? delay : 0,1,true);
      // Start looking back at a nearby object during the last step. Carry
      // the same fraction of the turn into reach(), ending at contact.
      const toward=Math.sign(faceX-to.x);
      if (onContact && !hurry && !reducedMotion.matches && lead.path.length &&
          lead.remaining<2.6 && lead.length>4 && toward===-actor.facing && art?.turn) {
        lead.pivot=.52*(1-lead.remaining/2.6);
        actor.facing=toward;
        paint(actor);
        art.turn(actor,lead.pivot);
      }
      if (pickup && !hurry && !reducedMotion.matches && lead.remaining<18) world.classList.add('desk-shot');
      else if (done && !hurry && !reducedMotion.matches && pose!==7 && lead.remaining<16) world.classList.add('detail-shot');
      if (companion) {
        const pace = Math.min(1.28,Math.max(.86,companion.length/Math.max(lead.length,10)));
        advance(companion,crossing?0:delay,pace,false);
      }
      if (lead.path.length || companion?.path.length) frame = requestAnimationFrame(tick);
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
  return { enabled, sceneKey, render, approach, scan, cancel, speaker, get moving(){return Boolean(job);}, get busy(){return locked;}, reset(){cancel();mountedScene=null;layer.replaceChildren();} };
})();
