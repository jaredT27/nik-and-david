/* The Paper Trail Quartet. Original lead sheets, synthesized instruments and foley.
   Each bar lists two bass notes, a piano voicing and a line in swung eighths.
   Pitches are MIDI numbers. A zero in the melody leaves a rest. */
const Soundstage = (() => {
  const charts = {
    dive: { bpm: 75, beats: 4, swing: .54, bars: [
      [33,40,[48,55,59,64],[0,0,76,0,83,0,81,0]],
      [29,36,[48,55,57,64],[0,0,79,0,0,76,0,0]],
      [38,45,[53,60,64,69],[0,0,74,0,81,0,79,0]],
      [40,47,[52,56,62,65],[0,0,76,0,71]]
    ]},
    hq: { bpm: 96, beats: 4, swing: .64, bars: [
      [38,45,[53,60,64,69], [0,0,0,69,72,0,76,75]],
      [43,38,[53,59,64,69], [74,0,0,0,0,71,69]],
      [36,43,[52,59,62,67]],
      [45,40,[55,58,61,65], [0,0,0,0,67,65,64,61]],
      [38,41,[53,60,64,69], [62,0,0,0,0,69,72]],
      [34,41,[53,56,62,64], [74,0,76,0,0,0,70]],
      [40,46,[55,58,62,65], [67,0,0,0,65]],
      [33,40,[55,58,61,64]]
    ]},
    daycare: { bpm: 85, beats: 4, swing: .58, bars: [
      [41,48,[57,60,64,67], [0,81,79,0,76,0,72]],
      [40,43,[55,60,62,67], [0,0,0,79,76]],
      [38,45,[53,60,64,69]],
      [37,44,[53,59,63,68], [0,0,0,0,0,75,77,80]],
      [36,43,[52,59,62,67], [79,0,0,0,0,76,74]],
      [41,36,[51,57,62,67]],
      [34,41,[53,57,60,62], [0,0,0,77,72,0,69]],
      [36,43,[52,58,62,67], [67]]
    ]},
    charity: { bpm: 112, beats: 4, swing: .51, bars: [
      [36,43,[51,58,62,67], [0,67,0,70,0,74,72,0]],
      [41,36,[51,57,62,67], [0,69,0,67]],
      [34,41,[53,57,60,62]],
      [39,46,[55,58,62,65], [0,0,0,0,0,70,74,77]],
      [32,39,[51,55,60,65], [0,75,0,72,0,70,67]],
      [38,44,[53,56,60,63], [0,65,0,0,68]],
      [43,38,[53,57,60,62]],
      [43,38,[53,56,59,63], [0,0,0,0,0,65,63,62]]
    ]},
    seniors: { bpm: 108, beats: 3, swing: .65, bars: [
      [34,41,[53,57,60,62], [74,0,0,77,74,72]],
      [43,38,[53,58,62,65], [70,0,0,67]],
      [36,43,[51,58,62,67]],
      [41,36,[51,57,62,67], [0,0,0,69,72,75]],
      [38,45,[53,57,60,65], [77,0,0,74,72,69]],
      [43,38,[53,56,59,62], [68,0,0,67]],
      [36,43,[51,58,62,67], [63]],
      [41,36,[51,57,60,62]]
    ]},
    finale: { bpm: 87, beats: 4, swing: .53, bars: [
      [40,47,[55,59,62,66], [0,0,0,71,70,0,67]],
      [39,46,[55,58,61,65], [65]],
      [38,45,[53,57,60,64]],
      [37,44,[52,55,59,64], [0,0,0,0,0,67,64,61]],
      [36,43,[52,58,62,66], [60,0,0,0,0,0,66]],
      [35,42,[51,57,60,66], [63,0,0,0,60]],
      [34,41,[50,56,61,65]],
      [35,42,[51,57,60,64]]
    ]},
    confront: { bpm: 114, beats: 4, swing: .63, bars: [
      [38,45,[53,59,64], [0,0,0,0,69,68,65]],
      [38,44,[53,56,62]],
      [38,43,[53,58,64], [0,0,0,0,67,65,64]],
      [33,40,[55,58,61,65]]
    ]}
  };

  const get = id => document.getElementById(id);
  const visible = id => get(id) && !get(id).classList.contains('hidden');
  const preference = 'nik-david-music';
  let enabled = true;
  try { enabled = localStorage.getItem(preference) !== 'off'; } catch { /* Private browsing */ }
  let ctx, master, hiss, felt, pluck, band, effects, bell, timer;
  let activated = false, unavailable = false, pageHidden = false, foot = 0;
  const frequency = note => 440 * 2 ** ((note - 69) / 12);
  const vary = () => .94 + Math.random() * .12;

  function gain(destination, level = 1) {
    const node = ctx.createGain();
    node.gain.value = level;
    node.connect(destination);
    return node;
  }
  function pan(destination, position) {
    if (!ctx.createStereoPanner) return gain(destination);
    const node = ctx.createStereoPanner();
    node.pan.value = position;
    node.connect(destination);
    return node;
  }
  function open() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || unavailable || !activated) return false;
    if (!ctx) {
      try {
        ctx = new Audio();
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -13;
        limiter.knee.value = 9;
        limiter.ratio.value = 9;
        limiter.attack.value = .003;
        limiter.release.value = .16;
        limiter.connect(ctx.destination);
        master = gain(limiter, .82);
        hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const data = hiss.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const wave = partials => ctx.createPeriodicWave(new Float32Array(partials.length), Float32Array.from(partials));
        felt = wave([0,1,.42,.17,.09,.05,.08,.02,.03]);
        pluck = wave([0,.83,1,.45,.21,.16,.06]);
      } catch {
        unavailable = true;
        ctx?.close?.().catch(() => {});
        return false;
      }
    }
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {});
    return ctx.state !== 'closed';
  }

  // One envelope per voice. Sources always finish themselves, even if a
  // crossfade retires the entire group before its last scheduled downbeat.
  function voice(source, output, bus, at, seconds, level, attack) {
    const amp = gain(bus, 0);
    output.connect(amp);
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(level, at + attack);
    amp.gain.exponentialRampToValueAtTime(.00001, at + seconds);
    source.start(at);
    source.stop(at + seconds + .005);
  }
  function tone(bus, at, hz, seconds, level, type = 'sine', end = hz, attack = .004) {
    const osc = ctx.createOscillator();
    if (typeof type === 'string') osc.type = type;
    else osc.setPeriodicWave(type);
    osc.frequency.setValueAtTime(hz, at);
    if (end !== hz) osc.frequency.exponentialRampToValueAtTime(end, at + seconds * .64);
    voice(osc, osc, bus, at, seconds, level, attack);
  }
  function rustle(bus, at, hz, end, seconds, level, attack = .003, q = .9) {
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    source.buffer = hiss;
    source.playbackRate.value = vary();
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(hz, at);
    filter.frequency.exponentialRampToValueAtTime(end, at + seconds);
    source.connect(filter);
    voice(source, filter, bus, at, seconds, level, attack);
  }
  function piano(bus, at, note, level, duration = 1.45) {
    const hz = frequency(note);
    tone(bus, at, hz, duration, level, felt, hz, .007);
    tone(bus, at, hz * 2.006, duration * .75, level * .29);
    tone(bus, at, hz * 3.012, .19, level * .18, 'triangle');
  }
  function vibes(bus, at, note, level) {
    const hz = frequency(note);
    tone(bus, at, hz, 2.3, level, 'sine', hz, .008);
    tone(bus, at, hz + 3.5, 1.8, level * .23, 'sine', hz + 3.5, .014);
    tone(bus, at, hz * 3.98, .21, level * .14);
    rustle(bus, at, 1900, 640, .048, level * .36);
  }
  function bass(bus, at, note, level) {
    const hz = frequency(note);
    tone(bus, at, hz, 1.63, level, pluck, hz * .994, .009);
    tone(bus, at, hz * 2.08, .16, level * .28, 'triangle', hz * 2);
    rustle(bus, at, 730, 160, .087, level * .31);
  }

  // The piano sits just behind the bass. A stereo pair of soft, filtered
  // reflections lets the mallets ring out without washing over dialogue.
  function club(bus) {
    const keys = pan(bus, -.22), bars = pan(bus, .26);
    const wall = ctx.createBiquadFilter();
    wall.frequency.value = 2450;
    keys.connect(wall);
    bars.connect(wall);
    for (const [delay, side] of [[.047,-.65],[.084,.67]]) {
      const echo = ctx.createDelay();
      echo.delayTime.value = delay;
      wall.connect(echo);
      echo.connect(gain(pan(bus, side), .115));
    }
    return { keys, bars, kit:pan(bus,.13), upright:pan(bus,-.04) };
  }
  // Quiet environmental accents between phrases. They live on the same
  // bus as the room, so a change of scene also cancels future echoes.
  function ambience({key,kit,index},time) {
    if (key==='dive' || key==='charity') {
      const underwater=key==='dive';
      rustle(kit,time,underwater?260:1250,underwater?130:430,.97,.057,.35,.48);
      if (underwater) {
        for(let i=0;i<4;i++) tone(kit,time+i*.122,165*vary(),.17,.021,'sine',415*vary());
      } else if (index%4===1) {
        for(let i=0;i<2;i++) tone(kit,time+i*.44,1310,.34,.018,'triangle',760,.057);
      }
    } else if (key==='hq' && index%4===2) {
      paper(kit,time);
      knock(kit,time+.4,680,.038);
    } else if (key==='daycare' && index%3===1) {
      [2080,2170,1790].forEach((hz,i)=>tone(kit,time+i*.16,hz,.118,.022,'sine',hz*1.24,.028));
    } else if (key==='seniors' && index%4===1) {
      [910,1250].forEach((hz,i)=>tone(kit,time+i*.12,hz,.4,.019));
    } else if(key==='finale' && index%2===1) {
      rustle(kit,time,1620,354,.9,.062,.17);
    }
  }

  function measure(group, at) {
    const { key, keys, bars, kit, upright, index } = group;
    const chart = charts[key], beat = 60 / chart.bpm, n = index % chart.bars.length;
    const chorus = Math.floor(index / chart.bars.length) % 4;
    const [root, fifth, chord, line] = chart.bars[n];
    const next = chart.bars[(n + 1) % chart.bars.length][0];
    const bossa = key === 'charity', waltz = key === 'seniors', tense = key === 'confront' || key === 'finale';
    const sparse = chorus === 1 || n === chart.bars.length - 1;
    const when = b => at + beat * b + Math.random() * .009;
    bass(upright, at, root, .29);
    if (!sparse || tense) bass(upright, when(waltz ? 2 : bossa ? 1.5 : 2), fifth, .21);
    if (tense || (!sparse && !waltz && (n % 2 || chorus === 2))) {
      if (tense) bass(upright, when(1 + chart.swing), root + 12, .125);
      bass(upright, when(3), next + (next > root ? -1 : 1), .175);
    }

    const comp = (offset, duration, velocity) => {
      const start = when(offset) + .013;
      chord.forEach((note, i) => piano(keys, start + i * .011, note, velocity * vary(), duration));
    };
    if (!sparse || n % 2 === 0) comp(waltz ? 1 : bossa ? .5 : n % 2 ? chart.swing : 0, tense ? 1.06 : 1.95, .064);
    if (!sparse && (bossa || waltz || n % 3 === 1)) comp(waltz ? 2 : bossa ? 2.5 : 2 + chart.swing, .86, .047);

    if (!sparse || tense) {
      for (let b = 1; b < chart.beats; b += 2) {
        rustle(kit, when(b) + .01, 4300, 1200, .28, .079, .017);
        if (!tense && !waltz) rustle(kit, when(b + chart.swing), 7100, 4300, .14, .031);
      }
      if (key !== 'daycare') rustle(kit, when(.04), 850, 4000, .72, .051, .32);
    }
    // Four passes: head, a stripped-back answer, trade instruments, rhythm break.
    if (line && (chorus === 0 || chorus === 2 || (chorus === 1 && n % 2))) {
      const useKeys = (waltz || key === 'finale') !== (chorus === 2);
      line.forEach((note, i) => {
        if (!note) return;
        const time = when(Math.floor(i / 2) + (i % 2 ? chart.swing : 0));
        if (useKeys) piano(keys, time, note, .105 * vary());
        else vibes(bars, time, note, .07 * vary());
      });
    }
    ambience(group,when(.42));
    group.index++;
    group.next = at + beat * chart.beats;
  }
  function schedule() {
    if (!band || ctx.state === 'closed') return;
    // A busy frame can defer a bar. Never rush through missed notes.
    const now = ctx.currentTime;
    if (band.next < now + .22) measure(band, Math.max(band.next, now + .016));
    timer = setTimeout(schedule, Math.max(50, (band.next - now - .17) * 1000));
  }

  function retire(bus, immediate = false) {
    if (!bus) return;
    if (immediate) { bus.disconnect(); return; }
    bus.gain.setTargetAtTime(0, ctx.currentTime, .012);
    setTimeout(() => bus.disconnect(), 100);
  }
  function stopScore(immediate) {
    clearTimeout(timer);
    if (band) retire(band.bus, immediate);
    band = null;
  }
  function scene() {
    if (visible('diveOverlay')) return 'dive';
    if (state.finished || state.phase === 'complete' || state.phase === 'title') return null;
    if (visible('confrontOverlay')) return 'confront';
    return state.phase === 'case' ? CASES[state.activeCaseIndex]?.id : state.phase;
  }
  function sync() {
    if (typeof state === 'undefined') return false;
    const cinema = visible('cinemaOverlay');
    const paused = cinema && get('cinemaOverlay').classList.contains('cinema-paused');
    const video = get('cinemaVideo');
    const soundtrack = cinema && visible('cinemaInsert') && video && !video.muted;
    const hidden = document.hidden || pageHidden;
    const quiet = state.muted || paused || hidden || soundtrack;
    if (quiet || (state.phase === 'title' && !cinema && !visible('diveOverlay'))) {
      stopScore(hidden);
      retire(effects, hidden);
      effects = bell = null;
      if (hidden && ctx?.state === 'running') ctx.suspend().catch(() => {});
      return false;
    }
    if (!open()) return false;
    // Don't carry a ringing handset or a solved-case sting into a movie.
    if (effects && effects.cinema !== cinema) {
      retire(effects);
      effects = bell = null;
    }
    if (!effects) {
      effects = gain(master);
      effects.cinema = cinema;
    }
    const key = enabled && !cinema && scene();
    if (key !== band?.key) {
      stopScore(false);
      if (charts[key]) {
        const bus = gain(master, 0);
        band = { bus, key, index:0, next:ctx.currentTime + .055, ...club(bus) };
        schedule();
      }
    }
    if (band) {
      const reading = visible('dialogueBox') || visible('caseModal') || visible('boardOverlay') || visible('wireOverlay') || visible('excursionOverlay') || visible('invoiceBench') || visible('fieldPuzzle');
      const level = reading ? .24 : .46;
      if (band.level !== level) {
        band.level = level;
        band.bus.gain.setTargetAtTime(level, ctx.currentTime, reading ? .07 : .105);
      }
    }
    return true;
  }

  function knock(bus, at, hz, velocity, span = .12) {
    tone(bus, at, hz, span, velocity, 'triangle', hz * .54, .002);
    rustle(bus, at, hz * 6, hz, span * .68, velocity * 1.4);
  }
  function paper(bus, t) {
    rustle(bus, t, 3600, 750, .23, .13, .017);
    rustle(bus, t + .048, 890, 4300, .35, .23, .084);
    rustle(bus, t + .17, 5100, 1250, .14, .095);
    knock(bus, t + .21, 147, .072);
  }
  function press(bus, t) {
    rustle(bus, t, 2000, 440, .115, .12, .052);
    knock(bus, t + .065, 155, .29, .23);
    knock(bus, t + .074, 510, .088);
    knock(bus, t + .194, 420, .055, .075);
  }
  function phone(t) {
    retire(bell);
    bell = gain(effects);
    // The striker rattles back and forth between two slightly dissonant cups.
    for (const offset of [0,.61]) {
      rustle(bell, t + offset, 630, 1950, .49, .058, .08);
      for (let i = 0; i < 9; i++) {
        const start = t + offset + i * .039 + Math.random() * .003;
        const hz = i % 2 ? 937 : 769;
        tone(bell, start, hz, .88, .023);
        tone(bell, start, hz * 1.71, .61, .023);
        tone(bell, start, hz * 2.91, .4, .014);
        tone(bell, start, hz * 4.3, .14, .009);
        knock(bell, start, 347, .032, .07);
      }
    }
  }
  function step({agent, hurry, scene}) {
    if (!sync() || visible('cinemaOverlay')) return;
    const david = agent === 'david';
    const t = ctx.currentTime + .003;
    const surface = {hq:1, daycare:1.19, charity:.89, seniors:1.27, finale:.72}[scene] || 1;
    const pitch = (david ? 148 : 218) * surface * vary() * (++foot % 2 ? .92 : 1);
    const x = parseFloat(get('sceneWorld').querySelector(david ? '.actor-david' : '.actor-nik')?.style.left) || 50;
    const bus = pan(effects, (x - 50) / 92);
    const weight = (hurry ? .077 : .088) * vary();
    knock(bus, t, pitch, weight, david ? .156 : .105);
    knock(bus, t + (hurry ? .026 : .046), pitch * 1.7, weight * .39, .082);
    rustle(bus, t + .012, 2450 * surface, 510, .12, david ? .045 : .066, .017);
  }
  function play(type) {
    if (!sync()) return;
    const bus = type === 'finale' || type === 'bust' ? gain(effects, .57) : effects;
    const t = ctx.currentTime + .004;
    switch (type) {
      case 'stop-button':
        knock(bus,t,480,.14);
        rustle(bus,t+.019,2300,460,.088,.16,.003);
        break;
      case 'tape':
        knock(bus, t, 340, .075);
        rustle(bus, t+.042, 350, 2670, .52, .05, .012);
        tone(bus,t+.18,880,.11,.035);
        break;
      case 'sonar':
        for (let i=0;i<4;i++) tone(bus,t+i*.16,1020,.4,.075/(1+i*i),'sine',1010);
        rustle(bus,t,410,118,.8,.08,.02);
        break;
      case 'dive':
        for (let i=0;i<9;i++) tone(bus,t+i*.045,150+i*25,.12,.035,'sine',310+i*40);
        rustle(bus,t,860,138,.65,.06,.05);
        break;
      case 'phone': phone(t); break;
      case 'receiver':
        retire(bell); bell = null;
        knock(bus, t, 470, .14);
        knock(bus, t + .048, 241, .19, .17);
        rustle(bus, t + .062, 1350, 530, .36, .068, .04);
        break;
      case 'select':
        knock(bus, t, 460 * vary(), .084, .063);
        knock(bus, t + .032, 265 * vary(), .05, .045);
        break;
      case 'page': paper(bus, t); break;
      case 'stamp': press(bus, t); break;
      case 'key':
        knock(bus, t, 370, .109);
        [1980,1470,2540].forEach((hz,i) => tone(bus, t + i * .018, hz * vary(), .29, .025));
        knock(bus, t + .09, 240, .081);
        break;
      case 'hint':
        rustle(bus, t, 1200, 3610, .21, .107, .052);
        vibes(bus, t + .041, 69, .068);
        vibes(bus, t + .18, 74, .05);
        break;
      case 'question':
        paper(bus, t);
        piano(bus, t + .025, 55, .086, .40);
        vibes(bus, t + .13, 62, .067);
        break;
      case 'counter':
        // A short wind-up, then the rubber stamp hits the photo.
        rustle(bus, t, 950, 4050, .17, .09, .04);
        press(bus, t + .19);
        [62, 65, 69].forEach((note, i) => piano(bus, t + .194 + .03*i, note, .105, .64));
        vibes(bus, t + .34, 81, .065);
        break;
      case 'clue':
        paper(bus, t);
        piano(bus, t + .067, 62, .102);
        vibes(bus, t + .153, 69, .083);
        vibes(bus, t + .292, 76, .06);
        break;
      case 'scan':
        knock(bus, t, 433, .15);
        tone(bus, t + .045, 116, .86, .048, 'triangle', 188, .18);
        rustle(bus, t + .038, 410, 3820, .85, .128, .33, 3.8);
        rustle(bus, t + .33, 3290, 630, .49, .099, .1);
        knock(bus, t + .63, 287, .094);
        break;
      case 'bust':
      case 'finale': {
        press(bus, t);
        const ending = type === 'finale';
        const run = ending ? [54,57,59,61,62,66,69,76] : [57,60,61,62,69];
        run.forEach((note, i) => piano(bus, t + .13 + i * .098, note, .12));
        const end = t + .17 + run.length * .098;
        bass(bus, end, 38, .23);
        [54,59,64,69].forEach(note => piano(bus, end, note, .083, 2.65));
        vibes(bus, end, ending ? 78 : 74, .077);
        rustle(bus, end, 6300, 1800, .76, .11);
        break;
      }
      default: gag(type, bus, t);
    }
  }

  // Give each optional sight gag its own little physical punchline.
  function gag(type, bus, t) {
    switch (type) {
      case 'bar0': case 'bar1': case 'bar2': case 'bar3':
        vibes(bus,t,[60,64,67,72][Number(type.at(-1))],.13);
        break;
      case 'gag-piano':
        [62,65,67,68,69,76,75,74].forEach((note,i) => piano(bus, t + i * .123, note, .092));
        break;
      case 'gag-coffee':
      case 'gag-juice':
        rustle(bus, t, 1200, 4300, .63, .147, .11);
        [0,.084,.23,.3].forEach(offset => tone(bus, t + offset, 380 * vary(), .112, .07, 'sine', 1050));
        break;
      case 'gag-cabinet':
        rustle(bus, t, 580, 890, .56, .22, .15);
        paper(bus, t + .138);
        knock(bus, t + .401, 101, .21, .25);
        break;
      case 'gag-sedan':
        for (const delay of [0,.23]) {
          for (const hz of [349,440]) tone(bus, t + delay, hz, .25, .059, pluck, hz * .99, .041);
        }
        break;
      case 'gag-jar':
      case 'gag-award':
        for (let i = 0; i < 6; i++) {
          const hz = 1680 * (1 + Math.random() * .76);
          tone(bus, t + i * .067, hz, .42, .033);
          tone(bus, t + i * .067, hz * 1.52, .24, .013);
          knock(bus, t + i * .067, hz / 7, .057);
        }
        break;
      case 'gag-bingo':
      case 'gag-crayons':
      case 'gag-candy':
        for (let i = 0; i < 9; i++) knock(bus, t + Math.sqrt(i) * .202, 385 + Math.random() * 290, .128 - i * .009);
        break;
      case 'gag-squeak':
        for (const start of [t+.43,t+.72]) {
          tone(bus,start,330,.15,.12,'sawtooth',139,.02);
          tone(bus,start,445,.12,.08,'triangle',177,.021);
          rustle(bus,start,780,140,.16,.13,.022);
          knock(bus,start+.08,252,.08);
        }
        // The squeaker triggers the recorded barking.
        // falls through
      case 'gag-chair':
        tone(bus, t, 464, .226, .084, 'triangle', 934, .046);
        tone(bus, t + .162, 932, .34, .069, 'triangle', 395, .05);
        rustle(bus, t, 1930, 470, .47, .094, .063);
        break;
      case 'gag-fog':
      case 'gag-window':
        rustle(bus, t, 220, 2860, .89, .195, .29);
        rustle(bus, t + .217, 3110, 360, .87, .167, .12);
        break;
      default:
        bass(bus, t, 46, .23);
        piano(bus, t + .134, 57, .097);
        tone(bus, t + .215, 305, .45, .104, pluck, 137, .024);
    }
  }

  // The two takes are sample-identical. Use playback time for captions,
  // falling back to a silent clock when muted or media playback is blocked.
  let cueFrame;
  function stopTape() {
    if (cueFrame) cancelAnimationFrame(cueFrame);
    cueFrame = 0;
    const tape = get('lunchTape');
    if (!tape || !tape.pause) return;
    tape.pause();
    get('lunchCue').querySelector('.sounding')?.classList.remove('sounding');
  }
  function listen() {
    stopTape();
    const tape = get('lunchTape');
    const marks = get('lunchCue').querySelectorAll('b');
    const started = performance.now();
    if (!state.muted && !document.hidden) {
      tape.currentTime = 0;
      tape.play().catch(() => {}); // The caption strips are always readable.
    }
    if (reducedMotion.matches) return;
    const beats = [.085,.60,1.015,1.31];
    function tick() {
      const t = tape.paused ? (performance.now()-started)/1000 : tape.currentTime;
      const active = t >= 3.24 ? -1 : beats.findLastIndex(b => t % 1.62 >= b);
      marks.forEach((el,i) => el.classList.toggle('sounding', active >= 0 && i === active + (t >= 1.62 ? 4 : 0)));
      cueFrame = t < 3.24 ? requestAnimationFrame(tick) : 0;
    }
    tick();
  }

  function toggleMusic() {
    enabled = !enabled;
    try { localStorage.setItem(preference, enabled ? 'on' : 'off'); } catch { /* Keep the in-memory choice */ }
    sync();
    return enabled;
  }
  function unlock(event) {
    if (!event.isTrusted) return;
    activated = true;
    if (ctx && ctx.state !== 'running') sync();
  }
  for (const event of ['pointerdown','keydown','click']) window.addEventListener(event, unlock, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopTape(); sync(); });
  window.addEventListener('pagehide', () => { pageHidden = true; stopTape(); sync(); });
  window.addEventListener('pageshow', () => { pageHidden = false; sync(); });
  get('sceneWorld')?.addEventListener('nik-step', event => step(event.detail));
  get('cinemaVideo')?.addEventListener('volumechange', sync);
  const observer = new MutationObserver(sync);
  for (const id of ['gameScreen','dialogueBox','boardOverlay','wireOverlay','diveOverlay','invoiceBench','fieldPuzzle','confrontOverlay','caseModal','cinemaOverlay','cinemaInsert']) {
    if (get(id)) observer.observe(get(id), { attributes:true, attributeFilter:['class'] });
  }
  return { play, sync, listen, stopTape, toggleMusic, get musicEnabled() { return enabled; } };
})();
