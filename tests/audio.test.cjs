const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(require('node:path').join(__dirname, '../audio.js'), 'utf8');

function setup({ storage = new Map(), webAudio = true } = {}) {
  const handlers = {}, classes = new Map(), voices = [], contexts = [];
  function element(id) {
    const names = new Set(['hidden']);
    classes.set(id, names);
    return {
      classList: { contains: name => names.has(name) },
      addEventListener: (name, fn) => { handlers[name] = fn; },
      querySelector: () => null
    };
  }
  const elements = new Map();
  const document = {
    addEventListener: (name, fn) => { handlers[name] = fn; },
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, element(id));
      return elements.get(id);
    }
  };
  const param = { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} };
  function node() {
    return {
      gain:param, frequency:param, Q:param, delayTime:param, playbackRate:param,
      threshold:param, knee:param, ratio:param, attack:param, release:param,
      connect() {}, disconnect() {}, setPeriodicWave() {},
      start(t) { voices.push(this); this.startTime = t; },
      stop(t) { assert.ok(Number.isFinite(t) && t > this.startTime); }
    };
  }
  class Audio {
    constructor() { contexts.push(this); this.state = 'running'; this.currentTime = 0; this.sampleRate = 48000; }
    createBuffer() { return { getChannelData: () => new Float32Array(48000) }; }
    createPeriodicWave() { return {}; }
    async suspend() { this.state = 'suspended'; }
    async resume() { this.state = 'running'; }
  }
  for (const type of ['Gain','DynamicsCompressor','Oscillator','BiquadFilter','BufferSource','Delay']) Audio.prototype['create' + type] = node;
  const state = { phase:'hq', muted:false };
  const sandbox = {
    document, state, MutationObserver:class { observe() {} }, setTimeout() {}, clearTimeout() {},
    window:{ AudioContext:webAudio && Audio, addEventListener: document.addEventListener },
    localStorage:{ getItem:key => storage.get(key), setItem:(key,value) => storage.set(key,value) }
  };
  const audio = vm.runInNewContext(source + '\nSoundstage', sandbox);
  const gesture = () => handlers.click({isTrusted:true});
  return { audio, gesture, state, voices, contexts, handlers, classes, document };
}

test('Audio waits for a real gesture, uses a single context and stops on hidden tabs', () => {
  const s = setup();
  s.handlers.click({isTrusted:false}); s.audio.play('phone');
  assert.equal(s.contexts.length, 0);
  s.gesture(); s.audio.sync();
  const count = s.voices.length;
  assert.ok(count > 0);
  s.audio.sync();
  assert.equal(s.voices.length, count, 'sync must not restart the same room');
  s.document.hidden = true; s.handlers.visibilitychange();
  s.audio.play('phone');
  assert.equal(s.contexts[0].state, 'suspended');
  assert.equal(s.voices.length, count);
  s.document.hidden = false; s.handlers.visibilitychange();
  assert.equal(s.contexts[0].state, 'running');
  assert.equal(s.contexts.length, 1);
  assert.ok(s.voices.length > count);
});

test('Music preference survives a reload independently of master mute and footsteps', () => {
  const storage = new Map();
  const first = setup({storage});
  first.audio.toggleMusic();
  const s = setup({storage});
  s.gesture(); s.audio.sync();
  assert.equal(s.audio.musicEnabled, false);
  assert.equal(s.voices.length, 0);
  s.handlers['nik-step']({detail:{agent:'david',scene:'seniors'}});
  const count = s.voices.length;
  assert.ok(count > 0);
  s.state.muted = true;
  s.audio.toggleMusic(); s.audio.play('clue');
  assert.equal(s.voices.length, count);
  assert.equal(setup({storage}).audio.musicEnabled, true);
});

test('Movies with their own audio and manual pauses suppress the game mix', () => {
  const s = setup();
  s.gesture();
  s.classes.get('cinemaOverlay').delete('hidden');
  s.classes.get('cinemaInsert').delete('hidden');
  s.document.getElementById('cinemaVideo').muted = false;
  s.audio.play('clue');
  assert.equal(s.voices.length, 0);
  s.classes.get('cinemaInsert').add('hidden');
  s.classes.get('cinemaOverlay').add('cinema-paused');
  s.audio.play('gag');
  assert.equal(s.voices.length, 0);
  s.classes.get('cinemaOverlay').delete('cinema-paused');
  s.audio.play('stamp');
  assert.ok(s.voices.length > 0);
});

test('Unavailable Web Audio or blocked storage never prevents playing', () => {
  const s = setup({webAudio:false,storage:null});
  s.gesture(); s.audio.play('phone'); s.audio.toggleMusic();
  assert.equal(s.audio.musicEnabled, false);
  assert.equal(s.contexts.length, 0);
});

test('A question, an exhibit and the squeaky toy make sound only when unmuted', () => {
  const s=setup();
  s.audio.toggleMusic();
  s.gesture();
  for (const id of ['question','counter','stop-button','gag-squeak','tape','sonar','dive','bar0','bar1','bar2','bar3']) {
    const start=s.voices.length;
    s.state.muted=true;
    s.audio.play(id);
    assert.equal(s.voices.length,start);
    s.state.muted=false;
    s.audio.play(id);
    assert.ok(s.voices.length>start,id);
  }
});

test('Lunch has two identical 1.62 second takes, including the click',()=>{
  const wav = require('node:fs').readFileSync(require('node:path').join(__dirname,'../assets/lunch-tape.wav'));
  assert.equal(wav.toString('ascii',0,4),'RIFF');
  assert.equal(wav.readUInt32LE(24),32000);
  const take = 1.62 * 32000 * 2;
  assert.equal(wav.length,44+2*take);
  assert.ok(wav.subarray(44,44+take).equals(wav.subarray(44+take)));
  for (const start of [.085,.60,1.015,1.31]) {
    const offset = 44+Math.round(start*32000)*2;
    assert.ok(wav.subarray(offset,offset+3200).some((v,i)=>i%2 && v>9 && v<247));
  }
});
