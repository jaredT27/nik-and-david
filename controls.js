// Leave speech off unless the player opts in. Only use installed English voices.
// Captions and input timing never depend on synthesis or on a network service.
window.CastAudio = (() => {
  const synth = window.speechSynthesis;
  const pref = 'nick-david-device-voices';
  const actors = {
    'Nick':[0,1.14,1.06], 'David':[1,.87,.97], 'Timmy':[2,1.29,1.12],
    'Mrs. Busybody':[3,1.21,.96], 'Ms. Shifty':[4,1.06,1.1], 'Chad':[5,.96,1.09],
    'Old Man Henderson':[6,.81,.87], 'Conspiracy Carl':[7,.92,1.14],
    'Slick Rick':[8,1.03,1.04], 'Dr. Swindlah':[9,.76,.94], 'Caller':[10,.78,.86]
  };
  let enabled = getStoredValue(pref) === 'on', current = null, voices = [];
  function refresh() {
    voices = synth?.getVoices().filter(v => v.localService && /^en([-_]|$)/i.test(v.lang)) || [];
    const live = document.querySelector('#wireOverlay [data-voice]');
    if (live) {
      live.disabled = !voices.length;
      live.textContent = 'Device voices · '+(!voices.length?'Unavailable':enabled?'On':'Off');
    }
  }
  function stop() {
    if (!current) return;
    current = null;
    synth.cancel();
  }
  function say(speaker, text) {
    stop();
    if (!enabled || state.muted || document.hidden || !text || !voices.length || !window.SpeechSynthesisUtterance) return;
    const [pick,pitch,rate] = actors[speaker] || [0,1,1];
    const line = new SpeechSynthesisUtterance(text);
    line.voice = voices[pick % voices.length];
    line.lang = line.voice.lang;
    line.pitch = pitch;
    line.rate = rate;
    line.volume = .87;
    line.onend = line.onerror = () => { if (current === line) current = null; };
    current = line;
    synth.speak(line);
  }
  function toggle() {
    enabled = !enabled;
    if (!enabled) stop();
    setStoredValue(pref, enabled ? 'on' : 'off');
  }
  refresh();
  synth?.addEventListener?.('voiceschanged', refresh);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide', stop);
  return {say, stop, toggle, get enabled(){return enabled;}, get available(){return !!voices.length;}};
})();

// Follow actual buttons in the current play space. No separate cursor or
// stale list of targets when a new clue is filed or an actor moves.
(() => {
  if (!navigator.getGamepads) return;
  const targets = 'button:enabled,a[href],[role="button"]:not([aria-disabled="true"])';
  function scope() {
    if (CaseCinema.active) return document.getElementById('cinemaOverlay');
    return getActiveDialog() || (state.phase === 'title' ? els.titleScreen : els.gameScreen);
  }
  function choices() {
    return [...scope().querySelectorAll(targets)].filter(b => {
      if (!b.getClientRects().length || b.closest('[inert]')) return false;
      const s = getComputedStyle(b);
      return s.visibility === 'visible' && s.pointerEvents !== 'none' && s.opacity !== '0';
    });
  }
  function step(x,y) {
    const all = choices(), from = document.activeElement;
    if (!all.length) return;
    let best = null, cost = Infinity;
    const center = b => {
      const r = b.getBoundingClientRect();
      return [r.left+r.width/2, r.top+r.height/2];
    };
    if (all.includes(from)) {
      const [fx,fy] = center(from);
      for (const b of all) {
        const [bx,by] = center(b), dx = bx-fx, dy = by-fy;
        const forward = dx*x+dy*y, cross = Math.abs(dx*y-dy*x);
        if (forward <= 2) continue;
        const distance = forward + cross * 2.6 + cross * cross / (forward + 10);
        if (distance < cost) { best = b; cost = distance; }
      }
    }
    (best || (x+y>0?all[0]:all.at(-1))).focus();
  }
  function key(name) {
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:name,bubbles:true,cancelable:true}));
  }
  function action(id) {
    if (id === 0) {
      const all = choices();
      if (all.includes(document.activeElement)) document.activeElement.click();
      else all[0]?.focus();
    } else if (id === 1) {
      if (getActiveDialog() === els.dialogueBox) advanceDialogue();
      else key('Escape');
    } else if (id === 2 || id === 9) key('b');
    else if (id === 3) key('l');
    else if (id === 4 || id === 5) key(String(id-3));
    else if (id === 6 || id === 7) {
      const all = choices(), i = all.indexOf(document.activeElement);
      if (all.length) all[(i+(id===6?-1:1)+all.length)%all.length].focus();
    }
  }
  let last = [], direction = '', repeat = 0, running = false;
  function pads() {
    try { return [...navigator.getGamepads()]; }
    catch { return []; } // Some embedded browsers restrict the gamepad API.
  }
  function frame(now) {
    const pad = pads().find(p => p?.connected && p.mapping === 'standard');
    if (!pad) {
      running = false; direction = ''; last = [];
      document.body.classList.remove('using-pad');
      return;
    }
    const down = pad.buttons.map(b => b.pressed);
    if (!document.hidden) {
      let x = down[14] ? -1 : down[15] ? 1 : Math.abs(pad.axes[0])>.58 ? Math.sign(pad.axes[0]) : 0;
      let y = down[12] ? -1 : down[13] ? 1 : Math.abs(pad.axes[1])>.58 ? Math.sign(pad.axes[1]) : 0;
      if (x && y) { if (Math.abs(pad.axes[0]) > Math.abs(pad.axes[1])) y=0; else x=0; }
      const d = x+','+y;
      if ((x || y) && (d !== direction || now >= repeat)) {
        document.body.classList.add('using-pad');
        step(x,y);
        repeat = now + (d !== direction ? 360 : 160);
      }
      direction = d;
      down.slice(0,10).forEach((pressed,i) => {
        if (pressed && !last[i]) { document.body.classList.add('using-pad'); action(i); }
      });
    }
    last = down;
    window.requestAnimationFrame(frame);
  }
  function begin() {
    if (!running) { running = true; window.requestAnimationFrame(frame); }
  }
  window.addEventListener('gamepadconnected',begin);
  window.addEventListener('pointerdown',()=>document.body.classList.remove('using-pad'));
  if (pads().some(Boolean)) begin();
})();
