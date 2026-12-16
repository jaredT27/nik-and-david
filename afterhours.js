// A short standalone salvage case. The buoy, oyster and wreck form a loop.
// Their arrangement stays fixed but the station numbers change on each dive.
window.AfterHours = (() => {
  const get = id => document.getElementById(id);
  const panel = get('diveOverlay');
  const slot = 'nick-david-liquid-assets';
  const echo = ['buoy','shell','wreck'];
  const spots = {
    buoy:[266,224,184,145], shell:[330,475,170,130], wreck:[975,416,207,208],
    fish:[736,207,144,110], bottle:[663,499,133,119]
  };
  const names = {buoy:'Ring the bell', shell:'Tap the oyster', wreck:'Knock on the wreck', fish:'Ask the angelfish', bottle:'Read the bottle'};
  const repeat = (n,f) => Array.from({length:n},(_,i) => f(i)).join('');
  let log, prior, transit, lock, signature;
  const rotation = n => [echo[n], echo[(n+2)%3], echo[(n+1)%3]];
  function fresh() {
    return {index: Math.floor(Math.random()*3), read:false, ping:false, step:0, found:false, verdict:''};
  }
  function read() {
    let data;
    try { data = JSON.parse(getStoredValue(slot)); } catch {}
    if (!data || !Number.isInteger(data.index) || !echo[data.index]) return fresh();
    const progress = fresh();
    progress.index = data.index;
    progress.read = data.read === true;
    progress.ping = progress.read && data.ping === true;
    if (progress.ping && Number.isInteger(data.step) && data.step >= 0 && data.step <= 3) progress.step = data.step;
    progress.found = progress.step === 3 && data.found === true;
    if (progress.found && ['return','donate'].includes(data.verdict)) progress.verdict = data.verdict;
    return progress;
  }
  function reef(x,y,scale,color) {
    return '<g transform="translate('+x+' '+y+') scale('+scale+')" stroke-linecap="round">'+
      ['#0d2439',color].map((ink,i)=>'<path d="M-20 4Q0 -34 -5 -97M-5 -54Q26 -45 27 -89M18 -61L43 -68M-7 -32Q-50 -33 -43 -79M-34 -46L-57 -60M-4 -73L-19 -87" stroke="'+ink+'" stroke-width="'+(i?13:19)+'" fill="none"/>').join('')+
      '<path d="M-18 2Q-1 -36 -8 -95M24 -84L20 -69M-45 -76L-44 -63" stroke="#fff4ca" opacity=".45" stroke-width="3" fill="none"/></g>';
  }
  function paint() {
    return `<svg class="depths" viewBox="0 0 1200 600" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" stroke="#102336" stroke-width="5">
    <defs>
      <linearGradient id="water" x2="0" y2="1"><stop stop-color="#1cacb5"/><stop offset=".38" stop-color="#116e91"/><stop offset="1" stop-color="#141a45"/></linearGradient>
      <linearGradient id="sand" x2=".45" y2=".8"><stop stop-color="#41a5aa"/><stop offset="1" stop-color="#255375"/></linearGradient>
      <linearGradient id="hull" x2="0" y2="1"><stop stop-color="#fff6a9"/><stop offset=".32" stop-color="#ffca34"/><stop offset=".75" stop-color="#f37918"/><stop offset="1" stop-color="#963845"/></linearGradient>
      <linearGradient id="dome" x2=".35" y2="1"><stop stop-color="#b1fcfa"/><stop offset=".65" stop-color="#317e9a"/><stop offset="1" stop-color="#202b5d"/></linearGradient>
      <radialGradient id="depthGlow"><stop stop-color="#acfdf2" stop-opacity=".8"/><stop offset="1" stop-color="#92fee0" stop-opacity="0"/></radialGradient>
    </defs>
    <path fill="url(#water)" stroke="none" d="M0 0h1200v600H0Z"/>
    <ellipse cx="580" cy="0" rx="680" ry="265" fill="url(#depthGlow)" stroke="none"/>
    <g fill="#b2fff3" opacity=".11" stroke="none">
      <path d="M204 0H416L79 557H0ZM451 0H530L166 573H105ZM774 0H855L695 530H560ZM886 0H1026L935 503H741Z"/>
      ${repeat(18,i => '<path d="M'+(73*i-30)+' '+(24+i%3*13)+'q36 -11 109 -2t77 0" stroke="#ebfffa" fill="none"/>')}
    </g>
    <g fill="#073050" stroke="none" opacity=".66">
      <path d="M0 167Q80 163 103 273T252 375T465 411T726 394T954 341Q1110 312 1112 222L1200 176V600H0Z"/>
      ${repeat(29,i => '<path d="M'+(i*46)+' 500q-50 -80 -23 -115t-7 -100q47 51 34 92t31 92Z" transform="translate(0 '+(i%6*18)+')"/>')}
      ${repeat(9,i => '<path d="M'+(345+i*30)+' '+(105+i%4*18)+'q20 -14 37 -2l14 -7v18l-14 -8q-14 10 -37 -1"/>')}
    </g>
    <path d="M0 446Q110 409 302 433T591 458T903 419T1200 463V600H0Z" fill="url(#sand)" stroke="#103956"/>
    ${repeat(40,i => '<ellipse fill="#103a5a" stroke="none" opacity=".6" cx="'+(i*273%1200)+'" cy="'+(452+(i%8)*19)+'" rx="'+(i%5+2)+'" ry="2.3"/>')}
    ${reef(159,445,.88,'#de7462')}${reef(774,461,.55,'#72cebe')}${reef(1037,443,.97,'#ed9778')}
    <g class="dive-chain"><path d="M181 251Q158 343 171 459" stroke="#132035" stroke-width="14" fill="none"/><path d="M181 251Q158 343 171 459" stroke="#7da3ad" stroke-dasharray="7 9" stroke-width="8" fill="none"/></g>
    <g id="deep-buoy"><path fill="#fb6640" d="M141 235L154 158H212L230 235Z"/><path fill="#fff0bb" d="M148 185H217L220 202H145Z"/>
      <rect x="119" y="219" width="133" height="36" rx="18" fill="#ee5042"/><rect x="158" y="135" width="47" height="23" rx="8" fill="#ffdb67"/>
      <path d="M134 230H214" stroke="#ffb494"/><circle cx="184" cy="241" r="8" fill="#ffd972"/></g>
    <g id="deep-wreck" transform="translate(1000 353) rotate(-13)">
      <path d="M-116 61L-140 -45L30 -27L47 -4L84 -20L132 0L84 81Z" fill="#773e35"/>
      <path d="M-122 7L98 40L82 69L-103 41Z" fill="#bb6334"/>
      <path d="M-125 -6L108 25M-121 25L89 54" stroke="#402536"/>
      <path d="M-92 -38L-96 -98H-11V-30Z" fill="#e6ae66"/><path d="M-121 -96H0L4 -109H-124Z" fill="#ab493a"/>
      <path d="M-66 -101L-67 -172M-65 -168Q-34 -169 14 -144L-65 -127" fill="#df5847"/>
      ${repeat(3,i => '<circle cx="'+(i*47-79)+'" cy="-7" r="15" fill="url(#dome)" stroke="#f2b657"/>')}
      <text x="-91" y="33" fill="#ffe28d" font-size="19" font-family="Georgia" font-weight="900" stroke="none" transform="rotate(7)">MV-204</text>
    </g>
    <g id="deep-shell">
      <path d="M237 483Q235 398 264 418Q275 381 310 415Q356 394 350 448Q393 446 365 482Z" fill="#cc82a9"/>
      <path d="M281 465L264 418M314 467L310 415M329 477L350 437" fill="none" stroke="#8e477b"/>
      <ellipse cx="304" cy="478" rx="74" ry="26" fill="#82285f"/><circle cx="300" cy="461" r="24" fill="#ffe7bd"/><circle cx="292" cy="453" r="7" fill="white" stroke="none"/>
      <path d="M228 472Q292 500 380 471Q354 524 306 519Q254 518 228 472Z" fill="#ffaf9b"/>
    </g>
    <g id="deep-fish" transform="translate(736 213)"><g class="deep-bob">
      <path d="M29 3L77 -35Q66 -4 81 31Z" fill="#fb7752"/><path d="M-31 -5Q16 -77 49 -49L31 0L17 48Z" fill="#ffa24c"/>
      <path d="M-60 0Q-18 -62 39 -8Q12 53 -60 0Z" fill="url(#hull)"/><path d="M-7 -28Q-23 -12 -5 23L12 19Q-2 -3 13 -20Z" fill="#fff1c4"/>
      <circle cx="-33" cy="-11" r="14" fill="white"/><circle cx="-38" cy="-11" r="5" fill="#112037"/><path d="M-58 3L-42 0"/></g></g>
    <g id="deep-bottle" transform="translate(662 500) rotate(28)"><path d="M-15 -28V-54H13V-28Q34 -22 29 0L28 46Q0 52 -25 46L-29 -1Q-33 -20 -15 -28" fill="#50bbb4"/>
      <rect x="-13" y="-65" width="25" height="15" fill="#e0a258"/><path d="M-20 -4H21L15 31H-19Z" fill="#ffe8b7"/><path d="M-11 8H8M-11 17H3" stroke-width="3"/></g>
    ${repeat(30,i=>'<circle class="deep-bubble" style="--delay:-'+(i*3.3%10)+'s" cx="'+((i*133+30)%1190)+'" cy="'+(160+i*47%408)+'" r="'+(2+i%6)+'" fill="none" stroke-width="1.8" stroke="#adfff1" opacity=".5"/>')}
    ${echo.map(k=>{const [x,y]=spots[k];return '<g id="echo-'+k+'" class="dive-mark"><circle cx="'+(x-3)+'" cy="'+(y-64)+'" r="22" fill="#0a2c39" stroke="#fff3a2" stroke-width="3"/><text x="'+(x-3)+'" y="'+(y-55)+'" font-size="25" text-anchor="middle" fill="#fff1a1" stroke="none" font-family="monospace">'+(rotation(log.index).indexOf(k)+1)+'</text></g>'}).join('')}
    <g id="bathysphere"><g class="deep-bob">
      <circle class="wave-one" r="68" fill="none" stroke="#89fff0" stroke-width="3"/>
      <path d="M-79 4L-117 -34V32Z" fill="#ed5445"/>
      <path d="M-17 -41V-73H7V-58" fill="none" stroke-width="17"/><path d="M-17 -41V-73H7V-58" fill="none" stroke="#ffb935" stroke-width="8"/>
      <path d="M-90 -5C-76 -53 -53 -61 20 -57Q92 -52 99 -3Q106 48 18 53Q-90 58 -90 -5Z" fill="url(#hull)"/>
      <path d="M-72 -11Q-64 -48 -16 -46M-70 29Q-3 52 65 25" stroke="#fff5b2" stroke-width="4" fill="none"/>
      ${repeat(2,i=>'<g transform="translate('+(i*70-31)+' -5)"><circle r="34" fill="#db9441"/><circle r="28" fill="url(#dome)"/><path d="M-17 -7Q-4 -25 11 -18" stroke="#c3fffe" fill="none"/></g>')}
      <path d="M-44 56V64H59M-76 64H-41M27 54V64" stroke="#0d223a" stroke-width="9"/>
      <circle cx="92" cy="-2" r="13" fill="#fff894"/>
      <path d="M96 -11L301 -91V82L97 7Z" fill="#f6ffbd" stroke="none" opacity=".15"/>
      <text x="0" y="44" font-family="monospace" text-anchor="middle" font-size="13" font-weight="900" fill="#502931" stroke="none">THE DEDUCTIBLE</text>
    </g></g>
    <path d="M0 435Q125 475 148 549Q247 536 317 600H0ZM1200 384Q1105 341 1070 490Q928 489 848 600H1200Z" fill="#20254d" stroke="#0a2039"/>
    ${reef(22,544,1.7,'#f76c68')}${reef(1140,554,1.6,'#6ecbb8')}${reef(1050,598,1.24,'#d65e70')}${reef(142,630,1.22,'#ca6091')}
    </svg>`;
  }
  function say(who,text) {
    get('diveVoice').textContent = who;
    get('diveWords').textContent = text;
    CastAudio.say(who,text);
  }
  function report() {
    get('diveConsole').innerHTML = log.verdict ? '<button data-again>New dive</button>' :
      log.found ? '<button data-decide="return">Return the sub</button><button data-decide="donate">Give it to the school</button>' :
      '<button data-ping>Sonar</button>';
    if (log.verdict) say('David',log.verdict === 'return' ?
      'The insurer got the sub back. The fish kept the captain’s chair. Case closed.' :
      'Fifty real kids just took their first field trip. Nick bought enough crayons for everyone. Case closed.');
    else if (log.found) say('Nick','The policy says “model submarine.” He claimed a real one. We can send the toy back or give it to a real classroom.');
    else if (log.step === 3) say('David','The fish spat out a tiny life jacket. Let’s ask our striped friend about the policy.');
    else if (log.ping) say('Nick','The next sound is number '+(log.step+1)+'. Visit the matching station.');
    else if (log.read) say('Nick','Three numbered echoes. Use Sonar to show where each sound came from.');
    else say(signature===2 ? 'The copier' : signature===1 ? 'Caller' : 'Timmy',
      (signature===2 ? 'Fresh off the press. ' : signature===1 ? 'Keep this off the record. ' : '')+'Swindlah filed a claim on an emotional-support submarine. His message is in that green bottle.');
  }
  function sync() {
    setStoredValue(slot,JSON.stringify(log));
    panel.classList.toggle('pinged',log.ping);
    panel.classList.toggle('resolved',!!log.verdict);
    echo.forEach((k,i)=>get('echo-'+k).classList.toggle('lit',rotation(log.index).slice(0,log.step).includes(k)));
    get('diveGauge').textContent = log.verdict?'Case closed':log.found?'Policy recovered':log.step+' / 3 signals';
  }
  function visit(key) {
    if (lock || log.verdict || log.found) return;
    lock = true;
    const [x,y] = spots[key];
    const sub = get('bathysphere');
    sub.style.transform = 'translate('+(key==='wreck'?x-188:x+130)+'px,'+(y-38)+'px)';
    playSfx('dive');
    clearTimeout(transit);
    transit = setTimeout(()=>{
      lock=false;
      const thing=get('deep-'+key);
      if (!reducedMotion.matches) thing.animate([{translate:'0 0'},{translate:'0 -18px'},{translate:'0 0'}],{duration:370});
      if (key==='bottle') {
        log.read=true;
        say('Nick','“To retrieve the policy, sound the three beacons in numerical order.” David, give me a ping.');
        playSfx('paper');
      } else if (key==='fish') {
        if(log.step===3) { log.found=true; playSfx('stamp'); report(); get('diveConsole').querySelector('button').focus(); }
        else say('David','That fish is holding something in its mouth. It won’t talk. I respect that.');
      } else if (log.ping && log.step<3) {
        if(rotation(log.index)[log.step]===key) {
          playSfx('bar'+log.step);
          log.step++;
          report();
        } else {
          playSfx('tape');
          say('David','That one is number '+(rotation(log.index).indexOf(key)+1)+'. We need number '+(log.step+1)+' next.');
        }
      } else {
        playSfx('bar'+echo.indexOf(key));
        say('Nick',log.step===3?'The fish is trying to tell us something.':log.read?'We need sonar to read the beacons.':'The bottle should have the instructions.');
      }
      sync();
    },reducedMotion.matches?0:670);
  }
  function draw() {
    panel.innerHTML = '<div class="dive-card"><header><div><small>Bonus case &nbsp; / &nbsp; Marina Vista</small><h2>Liquid Assets</h2></div><span id="diveGauge"></span><button data-surface>Surface ↑</button></header>'+
      '<div class="dive-chart">'+paint()+Object.entries(spots).map(([k,[x,y,w,h]])=>{
        const left=({buoy:181,shell:302,wreck:1000})[k]||x;
        return '<button data-visit-sea="'+k+'" aria-label="'+names[k]+'" style="left:'+((left-w/2)/12)+'%;top:'+((y-h/2)/6)+'%;width:'+(w/12)+'%;height:'+(h/6)+'%"><span>'+names[k]+'</span></button>';
      }).join('')+'</div><footer><div aria-live="polite"><b id="diveVoice"></b><p id="diveWords"></p></div><div id="diveConsole"></div></footer></div>';
    lock = false;
    sync(); report();
    panel.querySelector('[data-surface]').focus();
  }
  function open() {
    prior = document.activeElement;
    signature = state.finished ? (state.wire.edition || 0) : Number(getStoredValue('nick-david-source')) || 0;
    log = read();
    panel.classList.remove('hidden');
    draw();
    playSfx('dive');
  }
  function close() {
    clearTimeout(transit);
    CastAudio.stop();
    panel.classList.add('hidden');
    panel.replaceChildren();
    prior?.focus();
    Soundstage.sync();
  }
  panel.addEventListener('click',e=>{
    const el=e.target.closest('button');
    if(!el)return;
    const d=el.dataset;
    if('surface' in d) return close();
    if(lock)return;
    if(d.visitSea) visit(d.visitSea);
    if('ping' in d){
      playSfx('sonar');
      if(!reducedMotion.matches) panel.querySelector('.wave-one').animate([{scale:.5,opacity:1},{scale:5,opacity:0}],{duration:950});
      if(log.read) {log.ping=true;sync();say('David',log.step===3?'The signal moved. Try the fish.':'Listen for number '+(log.step+1)+'. The other stations can wait.');}
      else say('David','One glass echo down near the sand. Looks like a message in a bottle.');
    }
    if(d.decide && log.found){
      log.verdict=d.decide;
      Wire.award('deep');
      Wire.track();
      sync();report();
      playSfx('bust');
      panel.querySelector('[data-again]').focus();
    }
    if('again' in d){
      const index=(log.index+1)%3;
      log=fresh();log.index=index;
      draw();
    }
  });
  get('takeDive').addEventListener('click',open);
  get('returnDive').addEventListener('click',open);
  window.addEventListener('keydown',e=>{
    if(!AfterHours.active)return;
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}
  },true);
  return {get active(){return !panel.classList.contains('hidden');}};
})();
