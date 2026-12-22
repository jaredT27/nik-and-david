/* The remaining locations share the scene controls; each has its own document puzzle. */
const Adventure = (() => {
  const $=id=>document.getElementById(id), panel=$('fieldPuzzle');
  let current=null, done=null, inert=[], previousFocus=null, armed=false;
  function source() { return state.phase==='finale'?FINALE:CASES[state.activeCaseIndex]; }
  function found() { return state.phase==='finale'?state.finaleFound:state.collected[source()?.id]; }
  function line(text) { return [{speaker:'David',text,avatar:ASSETS.david}]; }
  function goal() {
    if (state.phase==='hq') return state.nextCaseIndex<CASES.length ? 'Answer the red hotline to take the next case.' : 'The fronts are closed. Answer the hotline for Swindlah Tower.';
    const s=source(); if (!s) return '';
    const f=found(), p=AdventureModel.puzzles[s.id];
    if (state.phase==='case' && !state.interviews[s.id].witness) return `Talk to ${s.witness.name}. They know where the records are hidden.`;
    if (p && !f.has(p.id)) {
      if (!f.has(p.prerequisite)) return p.lead;
      return `Choose David, then use ${p.tool} on ${s.evidence.find(e=>e.id===p.id).name}.`;
    }
    const missing=s.evidence.find(item=>!f.has(item.id));
    if (missing) return `Investigate ${missing.name}. Press H to reveal the objects in the room.`;
    if (state.phase==='case' && !state.interviews[s.id].owner) return `Interview ${s.owner.name} before confronting them.`;
    return state.phase==='finale' ? 'The entire paper trail is filed. Confront Dr. Swindlah.' : 'The evidence is complete. Confront the owner.';
  }
  function render() {
    const enabled=WalkScene.enabled(); $('agentDock').classList.toggle('hidden',!enabled);
    els.gameScreen.classList.toggle('adventure-active',enabled);
    if (!enabled) return;
    const agent=state.firstCase.agent, s=source(), p=AdventureModel.puzzles[s?.id];
    $('agentNik').setAttribute('aria-pressed',String(agent==='nik')); $('agentDavid').setAttribute('aria-pressed',String(agent==='david'));
    $('agentStatus').textContent=agent==='nik'?'Nick · interviews & deductions':'David · records & gadgets';
    $('agentGoal').textContent=goal(); $('distractButton').classList.add('hidden');
    $('scannerButton').classList.toggle('hidden',!p || found()?.has(p.id));
    $('scannerButton').textContent=armed ? `Put away ${p.tool}` : p?.tool || 'Field tools'; $('scannerButton').disabled=agent!=='david'; $('scannerButton').setAttribute('aria-pressed',String(armed));
    els.stage.classList.toggle('gadget-armed',armed);
    const ready=state.phase==='hq' ? state.nextCaseIndex>0 : (s && found().size===s.evidence.length && (state.phase==='finale' || (state.interviews[s.id].owner && state.interviews[s.id].witness)));
    $('adventureConfront').classList.toggle('hidden',!ready);
    $('adventureConfront').textContent=state.phase==='hq'?(state.nextCaseIndex<CASES.length?'Answer hotline':'Go to Swindlah Tower'):state.phase==='finale'?'Confront Swindlah':'Confront Owner';
    Inquiry.render();
  }
  function action() {
    if (getActiveDialog() || CaseCinema.active || WalkScene.busy) return;
    if (state.phase==='hq') { const phone=getHQHotspots()[0]; WalkScene.approach('hotline',phone.action); }
    else WalkScene.approach('owner',state.phase==='finale'?confrontFinale:confrontCase);
  }
  function tool() {
    if (getActiveDialog() || CaseCinema.active || WalkScene.busy) return;
    const s=source(),p=AdventureModel.puzzles[s?.id]; if (!p || state.firstCase.agent!=='david') return;
    const nextArmed=!armed;
    if (typeof FieldKit !== 'undefined') FieldKit.clear();
    armed=nextArmed; render(); playSfx('select');
    if (typeof FieldKit !== 'undefined') FieldKit.render();
  }
  function intercept(item, file) {
    const s=source(), f=found(); if (!s || !f) return false;
    if (Inquiry.pickup(s, item)) return true;
    const gate=AdventureModel.gate(s.id,item.id,f,state.firstCase.agent), p=AdventureModel.puzzles[s.id];
    if (gate==='pass') return false;
    if (gate==='agent') { showDialogue(line('Let me compare the records. Switch to David and I’ll put the numbers under a little pressure.')); return true; }
    if (gate==='prerequisite') { showDialogue(line(p.lead)); return true; }
    if (!armed) { showDialogue(line(`Choose ${p.tool} in the field kit, then click ${item.name} to use it.`)); return true; }
    if (state.phase==='case' && !state.interviews[s.id].witness) { showDialogue(line(`Ask ${s.witness.name} about the hidden records first.`)); return true; }
    armed=false; render(); if (typeof FieldKit !== 'undefined') FieldKit.render();
    WalkScene.scan(()=>open(p,file),'auditing-scene'); return true;
  }
  const bench = panel.querySelector('.field-records');
  const shell = panel.querySelector('.field-shell');
  const feedback = $('fieldFeedback');
  const labHelp = document.createElement('button');
  labHelp.id = 'labHelp';
  labHelp.textContent = 'Need a lead?';
  $('fieldChoices').appendChild(labHelp);
  let device = null;

  function open(p, onDone) {
    current = p;
    done = onDone;
    previousFocus = document.activeElement;
    inert = [...document.body.children].filter(el => el !== panel && el.tagName !== 'SCRIPT').map(el => [el, el.inert]);
    inert.forEach(([el]) => { el.inert = true; });
    const key = WalkScene.sceneKey();
    panel.dataset.puzzle = key;
    $('fieldTitle').textContent = p.title;
    $('fieldQuestion').textContent = p.question;
    $('fieldInstruction').textContent = p.instruction;
    panel.querySelector('header .eyebrow').textContent = 'David’s field lab   /   ' + p.tool;
    $('fieldFile').classList.add('hidden');
    labHelp.classList.toggle('hidden', state.detective);
    panel.classList.remove('hidden','solved');
    shell.scrollTop = 0;
    device = {charity: ledger, seniors: roster, finale: monitor}[key](p);
    if (!panel.classList.contains('solved')) (device.focus || $('closeField')).focus({preventScroll:true});
  }
  function solved() {
    if (!current || panel.classList.contains('solved')) return;
    panel.classList.add('solved');
    feedback.textContent = current.success;
    bench.querySelectorAll('button').forEach(b => { b.disabled = true; });
    labHelp.classList.add('hidden');
    $('fieldFile').classList.remove('hidden');
    $('fieldFile').focus();
    playSfx('clue');
  }
  function close(restore = true) {
    device?.cleanup?.();
    device = null;
    bench.replaceChildren();
    panel.classList.add('hidden');
    current = done = null;
    WalkScene.cancel();
    inert.forEach(([el,was]) => { el.inert = was; });
    inert = [];
    if (restore) {
      if (previousFocus?.isConnected && previousFocus.offsetParent !== null) previousFocus.focus();
      else $('agentDavid').focus();
      FieldKit.render();
    }
  }
  labHelp.addEventListener('click', () => {
    if (state.detective) return;
    device?.help();
    playSfx('hint');
  });
  $('closeField').addEventListener('click', () => close());
  $('fieldFile').addEventListener('click', () => {
    if (!panel.classList.contains('solved') || !done) return;
    const callback = done;
    close(false);
    callback();
  });
  document.addEventListener('keydown', event => {
    if (panel.classList.contains('hidden')) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); }
    else if (event.key === 'Tab') trapDialogFocus(event);
    else if (!panel.classList.contains('solved') && !event.altKey && !event.ctrlKey && !event.metaKey) device?.key?.(event);
    event.stopImmediatePropagation();
  }, true);

  function ledger(p) {
    const matched = new Set(state.labs.charity);
    let selected = null, drag = null, skipClick = false;
    const marks = side => p.marks[side].map(m => `
      <button data-mark="${m.id}" data-side="${side}" aria-pressed="false">
        <i class="pushpin" aria-hidden="true"></i><span>${m.label}</span><b>${m.value}</b>
      </button>`).join('');
    bench.innerHTML = `
      <div class="ledger-board">
        <article id="fieldSource">
          <h3>Marina Vista</h3>
          <p>Sport boat • Sales receipt</p>
          <svg viewBox="0 0 320 104" class="speedboat" role="img" aria-label="A speedboat flying a tiny paw flag" stroke="#163d52" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
            <g fill="none" stroke="#508f9c"><path d="M11 81q9-5 18 0m212 8q12-7 18-2t19 1M41 92q18-4 33 0m8 4h9m17-4h75m10-4h30M293 74h20"/></g>
            <g class="ledger-vessel">
              <path d="M43 71L20 68L23 48H52Z" fill="#578090"/>
              <path d="M196 49L170 17H90L83 25H110L79 54Z" fill="#fff4c9"/>
              <path d="M107 44L122 24H140L143 42ZM153 42L151 24H167L185 42Z" fill="#78c8c6"/>
              <path d="M48 52V7M48 8H79L70 17L79 27H48Z" fill="#e65a37"/>
              <path d="M57 21Q60 13 63 21Z" fill="#fff1c2" stroke="#fff1c2"/>
              <path d="M55 15L55 15.1M59 13L59 13.1M64 15L64 15.1" stroke="#fff4da"/>
              <path d="M32 51L293 37Q264 68 218 79H51Z" fill="#fff3ce"/>
              <path d="M37 61Q205 59 275 50Q253 74 218 79H51Z" fill="#24899f"/>
              <path d="M48 64Q204 65 253 58" stroke="#f8c24a" fill="none"/>
              <circle cx="211" cy="51" r="3" fill="#233e4f"/><circle cx="225" cy="50" r="3" fill="#233e4f"/>
            </g>
            <path d="M17 81Q30 90 50 80T87 81T126 79T160 79T200 78T248 75T287 77" fill="none" stroke="#36798f"/>
          </svg>
          ${marks('source')}
        </article>
        <article id="fieldRecord">
          <h3>Donation ledger</h3>
          <p>Kennel enrichment</p>
          ${marks('record')}
        </article>
        <svg class="ledger-strings" aria-hidden="true"></svg>
      </div>`;
    const board = bench.firstElementChild;
    const strings = board.querySelector('.ledger-strings');
    const pins = [...board.querySelectorAll('button')];
    const pin = id => pins.find(b => b.dataset.mark === id);
    function draw(pointer) {
      const bounds = board.getBoundingClientRect();
      function center(button) {
        const r = button.querySelector('i').getBoundingClientRect();
        return [r.x + r.width/2 - bounds.x, r.y + r.height/2 - bounds.y];
      }
      function thread([x,y], [u,v], preview = false) {
        const curve = `M${x} ${y} Q${(u+x)/2} ${(v+y)/2+23} ${u} ${v}`;
        return `<path d="${curve}" class="thread-shadow"/><path d="${curve}" class="${preview?'thread-loose':'thread-pinned'}"/>`;
      }
      strings.innerHTML = p.links.filter(([a]) => matched.has(a))
        .map(([a,b]) => thread(center(pin(a)), center(pin(b)))).join('') +
        (pointer && selected ? thread(center(selected), [pointer.clientX-bounds.x,pointer.clientY-bounds.y], true) : '');
    }
    function sync() {
      for (const button of pins) {
        const linked = p.links.some(([a,b]) => matched.has(a) && [a,b].includes(button.dataset.mark));
        button.classList.toggle('matched', linked);
        button.disabled = linked;
        button.setAttribute('aria-pressed', String(linked || selected === button));
      }
      if (matched.size === p.links.length) solved();
      draw();
    }
    function join(button) {
      if (!button || button.disabled) return;
      if (!selected || selected.dataset.side === button.dataset.side) {
        selected = button === selected ? null : button;
        feedback.textContent = selected ? selected.querySelector('b').textContent + ' picked. Find its twin on the other page.' : 'A receipt, a gold book and a very expensive dog paddle.';
        playSfx('select');
      } else {
        const [a,b] = selected.dataset.side === 'source' ? [selected,button] : [button,selected];
        if (!AdventureModel.connects(p, a.dataset.mark, b.dataset.mark)) {
          feedback.textContent = b.dataset.mark === 'kennel' ? 'MV-240 is a different vendor. Someone put those digits in a blender.' :
            b.dataset.mark === 'bait' ? 'One zero short. That would buy a much smaller boat.' : 'The vendor has letters. The amount has a dollar sign.';
          selected = a;
          playSfx('gag');
        } else {
          matched.add(a.dataset.mark);
          state.labs.charity = [...matched]; saveGame();
          selected = null;
          feedback.textContent = matched.has('boat-vendor') ? 'Marina Vista got the money. Does the payment cover the boat?' : 'Same price. Now check who cashed the check.';
          if (matched.size < p.links.length) playSfx('key');
        }
      }
      sync();
      if (button.disabled && !panel.classList.contains('solved')) pins.find(b => !b.disabled)?.focus({preventScroll:true});
    }
    board.addEventListener('click', event => {
      if (skipClick && event.detail) { skipClick = false; return; }
      join(event.target.closest('button'));
    });
    board.addEventListener('pointerdown', event => {
      skipClick = false;
      const start = event.target.closest('button');
      if (!start || start.disabled || !event.isPrimary || event.button !== 0) return;
      drag = {start, id:event.pointerId, x:event.clientX, y:event.clientY, moved:false};
      start.setPointerCapture(event.pointerId);
    });
    board.addEventListener('pointermove', event => {
      if (drag && event.pointerId === drag.id && !drag.moved && Math.hypot(event.clientX-drag.x,event.clientY-drag.y) > 5) {
        drag.moved = true;
        selected = drag.start;
        sync();
      }
      if (selected) draw(event);
    });
    board.addEventListener('pointerup', event => {
      if (!drag || event.pointerId !== drag.id) return;
      if (drag.moved) {
        const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-mark]');
        skipClick = true;
        if (target && target !== drag.start) join(target);
        else draw();
      }
      drag = null;
    });
    board.addEventListener('pointercancel', () => { drag = null; draw(); });
    board.addEventListener('pointerleave', () => { if (!drag) draw(); });
    const observer = window.ResizeObserver && new ResizeObserver(() => draw());
    observer?.observe(board);
    feedback.textContent = matched.size ? 'One link down. There’s still a loose end.' : 'A receipt, a gold book and a very expensive dog paddle.';
    sync();
    return {
      focus: pins.find(button => !button.disabled),
      cleanup() { observer?.disconnect(); },
      help() {
        feedback.textContent = !matched.has('boat-vendor') ?
          'Follow MV-204 from the receipt to the bottom line in the gold book.' :
          'The full $118,000 left the charity in a single wire transfer.';
      }
    };
  }

  function roster() {
    let pos = state.labs.seniors || {x:2,y:-1};
    let drag = null;
    const directions = {left:[-1,0], right:[1,0], up:[0,-1], down:[0,1]};
    const stepX = 35, stepY = 25;
    bench.innerHTML = `
      <div class="roster-lab">
        <article id="fieldSource" class="light-table">
          <div class="roster-legend"><span>Monday</span><span>Tuesday</span></div>
          <svg id="tracingGlass" aria-label="Monday and Tuesday attendance sheets. The signatures, stains and pen marks look very similar." role="img" viewBox="0 0 560 320">
            <defs>
              <g id="rosterInk" stroke="currentColor" fill="none" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
                <g stroke-width="1.35" stroke-dasharray="3 3" opacity=".6">
                  <path d="M141 117H405M141 170H405M141 222H405"/>
                </g>
                <g fill="currentColor" stroke="none" font-family="Bradley Hand, Snell Roundhand, cursive" font-size="31" font-style="italic">
                  <text x="152" y="111" transform="rotate(-2 152 111)">Blanche D.</text>
                  <text x="150" y="166" transform="rotate(1 150 166)">Dorothy Z.</text>
                  <text x="153" y="218" transform="rotate(-4 153 218)">Rose N.</text>
                </g>
                <path d="M151 118Q256 104 311 115Q323 117 326 113M186 172Q219 162 265 164T344 156M162 221Q187 211 246 214T300 205"/>
                <g transform="translate(357 183) rotate(-25)" opacity=".7" stroke-width="4">
                  <path d="M-23-12a28 28 0 1 0 17-15M-16-23l-2 2M-14-28l-4 1"/>
                  <path d="M-23 13a26 26 0 0 0 25 17" stroke-width="2"/>
                  <circle cx="20" cy="-29" r="2"/><circle cx="16" cy="-36" r="1"/>
                </g>
                <path d="M364 101Q378 90 391 86Q377 100 367 113L359 102Z" fill="currentColor"/>
              </g>
            </defs>
            <g class="form-base">
              <rect x="117" y="76" width="314" height="160" rx="3" stroke="currentColor" stroke-width="2" fill="#f8ffea"/>
              <use href="#rosterInk"/>
            </g>
            <g class="form-copy">
              <rect x="117" y="76" width="314" height="160" rx="3" stroke="currentColor" stroke-width="2" stroke-dasharray="7 4" fill="currentColor" fill-opacity=".04"/>
              <use href="#rosterInk"/>
            </g>
          </svg>
          <p id="rosterOffset" aria-live="polite"></p>
        </article>
        <article id="fieldRecord">
          <div class="meal-slip">
            <h3>Sunny Days</h3>
            <p>Daily meal claim</p>
            <div><span>Meals served</span><b>100</b></div>
            <div><span>Fresh signatures</span><b>100</b></div>
            <strong>Certified by Rick</strong>
          </div>
          <div class="nudge-controls" role="group" aria-label="Move Tuesday’s sheet">
            ${Object.keys(directions).map((dir,i) => `<button data-nudge="${dir}" aria-label="Move ${dir}">${['←','→','↑','↓'][i]}</button>`).join('')}
          </div>
        </article>
      </div>`;
    const glass = $('tracingGlass');
    const copy = glass.querySelector('.form-copy');
    function place({x,y}) { copy.setAttribute('transform', `translate(${x*stepX},${y*stepY})`); }
    function move(next) {
      const changed = next.x !== pos.x || next.y !== pos.y;
      pos = next;
      place(pos);
      if (changed) {
        state.labs.seniors = pos; saveGame();
        if (pos.x || pos.y) playSfx('key');
      }
      const diff = [
        pos.x && Math.abs(pos.x) + (pos.x > 0 ? ' right' : ' left'),
        pos.y && Math.abs(pos.y) + (pos.y < 0 ? ' up' : ' down')
      ].filter(Boolean);
      $('rosterOffset').textContent = diff.length ? 'Tuesday is ' + diff.join(' and ') : 'Exact copy  •  3 signatures';
      if (!diff.length) { solved(); return; }
      feedback.textContent = !pos.x ? 'The names line up across. Now slide Tuesday up or down.' :
        !pos.y ? 'The rows line up. Slide Tuesday sideways until those coffee rings meet.' :
        'One hundred diners. Three signatures. And a very familiar coffee stain.';
    }
    function nudge(dir) { move(AdventureModel.moveTracing(pos, ...directions[dir])); }
    for (const button of bench.querySelectorAll('[data-nudge]')) {
      button.addEventListener('click', () => nudge(button.dataset.nudge));
    }
    function offset(event) {
      const scale = 560/glass.getBoundingClientRect().width;
      return {
        x: Math.max(-3, Math.min(3, pos.x + (event.clientX-drag.x)*scale/stepX)),
        y: Math.max(-3, Math.min(3, pos.y + (event.clientY-drag.y)*scale/stepY))
      };
    }
    glass.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || panel.classList.contains('solved')) return;
      drag = {x:event.clientX,y:event.clientY,id:event.pointerId};
      glass.setPointerCapture(event.pointerId);
    });
    glass.addEventListener('pointermove', event => { if (drag?.id === event.pointerId) place(offset(event)); });
    glass.addEventListener('pointerup', event => {
      if (drag?.id !== event.pointerId) return;
      const {x,y} = offset(event);
      drag = null;
      move(AdventureModel.moveTracing({x:0,y:0},x,y));
    });
    glass.addEventListener('pointercancel', () => { drag = null; place(pos); });
    move(pos);
    return {
      focus: bench.querySelector('[data-nudge=left]'),
      key(event) {
        const dir = event.key.replace('Arrow','').toLowerCase();
        if (directions[dir] && !drag) { event.preventDefault(); nudge(dir); }
      },
      help() {
        const steps = [pos.x && Math.abs(pos.x) + (pos.x > 0 ? ' left' : ' right'),
          pos.y && Math.abs(pos.y) + (pos.y > 0 ? ' down' : ' up')].filter(Boolean);
        feedback.textContent = 'Move the red sheet ' + steps.join(', then ') + '. Watch the coffee rings.';
      }
    };
  }

  function monitor() {
    let turns = state.labs.finale || [...AdventureModel.relayStart];
    const starts = ['Daycare','Charity','Senior meals'];
    const records = CASES.map(file => Inquiry.exhibit(file));
    const codes = ['OS-100','SW-001','CS-010'];
    const base = AdventureModel.trace(Array(9).fill(0)).masks;
    const arms = ['M50 50V0','M50 50H100','M50 50V100','M50 50H0'];
    const badges = [
      '<path d="M6 29L32 8 58 29H52V54H12V29ZM24 54V34H40V54M14 25H50"/><circle cx="32" cy="21" r="3"/>',
      '<ellipse cx="13" cy="27" rx="6" ry="8" transform="rotate(-23 13 27)"/><ellipse cx="25" cy="16" rx="5" ry="8"/><ellipse cx="40" cy="16" rx="5" ry="8"/><ellipse cx="52" cy="27" rx="6" ry="8" transform="rotate(23 52 27)"/><path d="M17 43Q32 16 47 43C56 59 37 51 32 51S9 59 17 43Z"/>',
      '<path d="M7 43H57L51 51H13ZM11 43A21 21 0 0 1 53 43M20 36Q22 30 27 29M32 22V15M28 14H36"/>'
    ];
    function dial(mask,i) {
      const spokes = arms.filter((_,j) => mask & (1 << j)).join('');
      const emboss = mask === 3 ? 'M50 13L53 17L50 21L47 17Z' :
        mask === 11 ? 'M45 14L50 20L55 14L50 16Z' : 'M46 14H54L50 20Z';
      return `<button class="relay" data-relay="${i}">
        <svg aria-hidden="true" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" class="dial-bed"/>
          <circle cx="50" cy="50" r="38" class="dial-engraving" stroke-dasharray="1.5 3.475"/>
          <g class="dial-turn">
            <g class="dial-ornament">
              ${Array.from({length:12},(_,n)=>`<path transform="rotate(${n*30+15} 50 50)" d="${emboss}"/>`).join('')}
              <circle class="dial-engraving" cx="50" cy="50" r="27"/>
            </g>
            <path d="${spokes}" class="dial-groove"/>
            <path d="${spokes}" class="relay-line"/>
            <path d="${spokes}" class="relay-data"/>
            ${arms.map((_,j) => mask & (1<<j) ? `<path transform="rotate(${j*90} 50 50)" d="M42 11V3H58V11" class="dial-contact"/>` : '').join('')}
          </g>
          <circle class="dial-hub" cx="50" cy="50" r="18"/>
          <circle class="dial-gem" cx="50" cy="50" r="13"/>
          <ellipse cx="46" cy="44" rx="6" ry="3.3" transform="rotate(-32 46 44)" fill="#fff" opacity=".8"/>
          <path d="M53 58Q58 57 59 52" stroke="white" stroke-width="1.5" fill="none" opacity=".55"/>
        </svg>
      </button>`;
    }
    panel.querySelector('header .eyebrow').textContent = 'Penthouse   /   Transfer archive';
    bench.innerHTML = `
      <div class="tower-rack">
        <div class="tower-readout">
          <b>Master ledger <strong>SW-001</strong></b>
          <div class="meter-lamps" aria-hidden="true"><i></i><i></i><i></i></div>
          <span id="towerScore" aria-live="polite"></span>
        </div>
        <div class="tower-crt">
          <div class="tower-fronts">
            ${starts.map((name,i) => `<div class="feed">
              <span>${name}${records[i] ? `<small>${records[i].label} · ${records[i].credit}</small>` : ''}</span>
              ${records[i] ? evidencePhoto(CASES[i].id,records[i].paper) : ''}
              <svg viewBox="0 0 64 64" aria-hidden="true">${badges[i]}</svg>
            </div>`).join('')}
          </div>
          <div class="tower-relays" role="group" aria-label="Transfer paths. Turn each dial a quarter turn clockwise.">
            ${base.map(dial).join('')}
          </div>
          <div class="tower-accounts">
            ${codes.map(code => `<div class="account"><span>${code}</span></div>`).join('')}
            <div class="vault-pass" aria-hidden="true">
              <small>Account holder</small>
              <img alt="" src="${ASSETS.swindlah}"/>
              <strong>Swindlah Holdings</strong>
              <b>SW-001</b>
            </div>
          </div>
        </div>
      </div>`;
    const relays = [...bench.querySelectorAll('.relay')];
    const fronts = bench.querySelector('.tower-fronts');
    const accounts = bench.querySelector('.tower-accounts');
    const rotations = [...turns];
    const lamps = bench.querySelector('.meter-lamps');
    function draw(){
      const {masks,live,verified,sources,decoys,solved:complete} = AdventureModel.trace(turns);
      relays.forEach((button,i) => {
        button.classList.remove('help-relay');
        button.classList.toggle('energized', live.has(i));
        button.classList.toggle('connected', verified.has(i));
        button.querySelector('.dial-turn').style.transform = `rotate(${rotations[i]*90}deg)`;
        const route = AdventureModel.directions.filter(d => masks[i]&d.bit).map(d => d.name).join(', ');
        const status = verified.has(i) ? 'linked to SW-001' : live.has(i) ? 'live' : 'unconnected';
        button.setAttribute('aria-label', `Dial ${i+1}, row ${Math.floor(i/3)+1}, column ${i%3+1}, ${route}, ${status}. Rotate clockwise.`);
      });
      for (let i=0;i<3;i++) {
        fronts.children[i].classList.toggle('connected', sources.includes(i*3));
        accounts.children[i].classList.toggle('connected', i===1 && sources.length>0);
        accounts.children[i].classList.toggle('decoy', decoys.has(i*3+2));
        lamps.children[i].classList.toggle('lit',sources.includes(i*3));
      }
      $('towerScore').textContent = sources.length + ' / 3 traced';
      if (complete) {
        accounts.querySelector('.vault-pass').removeAttribute('aria-hidden');
        $('fieldQuestion').textContent = 'Account holder revealed';
        $('fieldInstruction').textContent = 'Daycare. Rescue dogs. Senior meals. All three trails end at the penthouse.';
        $('fieldTitle').textContent = 'Swindlah Holdings.';
        solved();
        playSfx('stamp');
        return;
      }
      feedback.textContent = decoys.size ? 'That trail hits a decoy. Close the path to ' + codes[(decoys.values().next().value-2)/3] + '.' :
        sources.length === 2 ? 'One transfer left. Trace the ' + ['daycare','charity','senior meals'][[0,3,6].find(i => !sources.includes(i))/3] + ' deposit.' :
        sources.length === 1 ? 'One trail confirmed. Two more to follow.' :
        'Follow the gold. A green line confirms a match with the ledger.';
    }
    for (const [index,button] of relays.entries()) {
      button.addEventListener('click', () => {
        turns = AdventureModel.rotateRelay(turns,index);
        rotations[index] += 1;
        state.labs.finale = turns; saveGame();
        playSfx('key'); draw();
      });
    }
    draw();
    return {
      focus: relays[0],
      key(event) {
        const index = relays.indexOf(document.activeElement);
        const dir = AdventureModel.directions.find(d => event.key.toLowerCase() === 'arrow'+d.name);
        if (index < 0 || !dir) return;
        event.preventDefault();
        if ((dir.bit===8 && index%3===0) || (dir.bit===2 && index%3===2)) return;
        relays[index+dir.delta]?.focus();
      },
      help() {
        const next = AdventureModel.relayHint(turns);
        if (!next) return;
        relays[next.index].classList.add('help-relay');
        relays[next.index].focus({preventScroll:true});
        feedback.textContent = `Turn the highlighted dial ${['','once','twice','three times'][next.steps]}. Each turn rotates it clockwise.`;
      }
    };
  }

  function hint() {
    if(state.detective || WalkScene.busy || getActiveDialog())return;
    WalkScene.cancel();
    const message=goal(), s=source();
    if (Inquiry.hint(s)) return;
    const target=s?.evidence.find(item=>message.includes(item.name));
    showDialogue(line(message),()=>{ if(target) pulseHint(target.id); });
  }
  return {render,action,tool,intercept,hint,disarm(){armed=false;},get armed(){return armed;},reset(){armed=false;close(false);},get busy(){return !panel.classList.contains('hidden');}};
})();
