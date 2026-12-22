// Line two. Each reel can be worked independently, including after the trial.
// Only IDs from the authored exhibit lists survive a save round trip.
window.Wire = (() => {
  const $ = id => document.getElementById(id);
  const panel = $('wireOverlay');
  const stages = ['hq', 'daycare', 'charity', 'seniors', 'finale'];
  const locations = ['HQ', 'Daycare', 'Rescue', 'Sunny Days', 'Tower'];
  const archive = 'nick-david-newsroom-v1';
  const editionKey = 'nick-david-last-edition';
  const reels = [
    {
      title: 'The lunch cruise', tape: '“They served twelve lobsters on a field trip. Check the crayons. Then find me a kennel that floats.”',
      cards: [['receipts','signin','toys'],['kennels','food','boat']],
      answer: ['receipts','boat'],
      reveal: 'David holds both pages up to the light. The lobster bill and the boat rental share a staple hole. And a little arc of melted butter.',
      result: 'A dinner cruise, billed twice', marks: ['4,800 · Lobster × 12','MV-204 · Kennel enrichment']
    },
    {
      title: 'Nearly identical', tape: '“The little boy who signed himself in at nine also came for the early bird special. He aged sixty years by four.”',
      cards: [['empty-photo','signin','note'],['attendance','medicare','meal-trays']],
      answer: ['signin','attendance'],
      reveal: 'Two lists of names. David spots something odd below the last signatures.',
      result: 'Two guest lists', marks: ['09:00 · Daycare register','16:00 · Lunch register']
    },
    {
      title: 'The fourth copy', tape: '“Three fronts. Two sets of books. One little mark. Put the rescue’s accounts beside the boss’s books. Look in the gutter.”',
      cards: [['stock-dogs','boat','ledger'],['money-monitor','master-ledger','secret-lair']],
      answer: ['ledger','master-ledger'],
      reveal: 'The same scuff turns up below both totals. Just like the one at the bottom of our phone bill.',
      result: 'One account on both ledgers', marks: ['SW-001 · Marina Vista','SW-001 · Swindlah Holdings']
    }
  ];
  const clips = [
    {name:'City desk', title:'$100 Million Fraud Exposed'},
    {name:'Protect the source', title:'Quiet Tip Saves City Millions', deck:'Anonymous caller keeps the line open.',
      story:'Nick blacked out the serial number. At dawn the hotline rang again. “Tray two is empty,” said a familiar voice. David bought it the good paper.'},
    {name:'Credit the copier', title:'Copier Cracks $100M Case', deck:'Office equipment earns a byline.',
      story:'Timmy carried the copier to the press conference. It made a small speech, seventeen copies and, for the first time in its life, a friend.'}
  ];
  const exhibits = new Map([...CASES, FINALE].flatMap(file => file.evidence.map(item => [item.id,{...item,room:file.id}])));
  function filed(id, collected = state.collected, finale = state.finaleFound) {
    const room = exhibits.get(id)?.room;
    return !!(room === 'finale' ? finale : collected[room])?.has(id);
  }
  function solved(line, data = state.wire) {
    return reels[line].answer.every((id, i) => data[line]?.[i] === id);
  }
  function count(data = state.wire) {
    return reels.filter((_,i) => solved(i,data)).length;
  }
  function restore(raw, collected, finale) {
    const out = {};
    reels.forEach((row,i) => {
      out[i] = row.cards.map((ids,k) => ids.find(id => id === raw?.[i]?.[k] && filed(id,collected,finale)) || null);
    });
    if (count(out) === reels.length && [1,2].includes(raw?.edition)) out.edition = raw.edition;
    return out;
  }
  const milestones = {
    scoop:['Extra! Extra!', 'Print a scoop from two clues.'],
    collector:['Lost & found', 'Solve all five side rooms.'],
    field:['Nosy by nature', 'Find all 15 field jokes.'],
    witness:['On the record', 'Get a signed admission.'],
    ears:['Party line', 'Trace all three calls.'],
    source:['Off the record', 'Protect the caller in print.'],
    credit:['Staff writer', 'Give the caller a byline.'],
    press:['Hot off the press', 'Finish a case at the tower.'],
    courier:['Pigeon post', 'Collect five courier feathers.'],
    star:['Private eye', 'Finish in Detective mode.'],
    mail:['Night shift', 'Deliver the lost parcel on the map.'],
    deep:['Liquid assets', 'Close the submarine case.']
  };
  let record = {};
  try { record = JSON.parse(getStoredValue(archive)) || {}; } catch {}
  const list = (arr, valid) => new Set(Array.isArray(arr) ? arr.filter(v => valid.includes(v)) : []);
  const badges = list(record.badges, Object.keys(milestones));
  const trophies = list(record.trophies, stages);
  let recording = '', channel = 0, tab = '', feedback = '', oldFocus, detective = false;
  const award = key => { if (key in milestones) badges.add(key); };
  function track() {
    const current = window.Excursions?.completed?.() || [];
    if (current.some(key=>!trophies.has(key))) window.Life?.prepareOutfits?.();
    current.forEach(key => trophies.add(key));
    if (trophies.size === stages.length) award('collector');
    if (stages.every(key=>state.life[key])) award('courier');
    if (state.deductions.size) award('scoop');
    if (getTotalObservations() === getObservationTotal()) award('field');
    if (window.Inquiry?.summary?.().confessions) award('witness');
    if (count() === 3) award('ears');
    if (state.finished) {
      // This slot never replaces an investigation already in progress.
      if (setStoredValue(editionKey, JSON.stringify(serializeSave()))) $('pastEdition').classList.remove('hidden');
      award('press');
      if (state.detective) award('star');
      if (state.wire.edition) award(state.wire.edition === 1 ? 'source' : 'credit');
    }
    const next = JSON.stringify({badges:[...badges],trophies:[...trophies]});
    if (next !== recording) {
      recording = next;
      setStoredValue(archive, next);
    }
    $('returnDive').classList.toggle('hidden',!badges.has('press'));
    render();
  }
  function ring(id) {
    const i = reels.findIndex(r=>r.answer.includes(id) && r.answer.every(key=>filed(key)));
    if (i < 0) return [];
    return [{speaker:'Timmy',avatar:ASSETS.timmy,text:[
      'Someone left a message on Line 2 about a lobster with sea legs. Check the little phone up top.',
      'Line 2 again. This time I heard a school bell, a dinner bell, then a very familiar squeak.',
      'Our caller just sent us the tower accounts. From inside HQ. Check the third tape on Line 2.'
    ][i]}];
  }
  function render() {
    $('gameScreen').classList.toggle('detective', state.detective);
    const possible = reels.filter((r,i) => !solved(i) && r.answer.every(id => filed(id))).length;
    $('wireButton').classList.toggle('call-waiting', possible > 0 || (count() === 3 && !state.wire.edition));
    $('wireButton').dataset.tip = possible ? 'New connection · Line 2 · L' : 'Line 2 · Calls & souvenirs · L';
    $('hintButton').hidden = $('revealObjects').hidden = state.detective;
  }
  function edition() {
    track();
    setStoredValue('nick-david-source',String(state.wire.edition || 0));
    const clip = clips[state.wire.edition || 0];
    const stats = window.Inquiry?.summary?.() || {};
    const blurb = stats.exposed ? ' One bluff nearly cost the team its source.' :
      stats.confessions ? ' The signed admissions are already framed at HQ.' : '';
    $('modalTitle').textContent = clip.title;
    $('lateEdition').textContent = count() === 3 ? 'Editor’s desk' : 'Line 2 · ' + count() + '/3';
    if (clip.story) {
      document.querySelector('#pressReport .scoop h3').textContent = clip.deck;
      $('pressQuote').textContent = clip.story + blurb;
    } else {
      document.querySelector('#pressReport .scoop h3').textContent = 'One bank account. Three very bad excuses.';
      if (blurb) $('pressQuote').textContent += blurb;
    }
    $('pressDetail').textContent = 'Late edition  /  A fourth claim just surfaced. Who insures an emotional-support submarine?';
  }
  const button = (attr, label, active = false, locked = false) =>
    '<button '+attr+' aria-pressed="'+active+'"'+(locked?' disabled':'')+'>'+label+'</button>';
  function reachable() {
    return stages.filter((key,i)=>i === 0 || i <= state.nextCaseIndex || WalkScene.sceneKey() === key || state.finished);
  }
  function concessions() {
    const unlocked = trophies.size > 0;
    return '<div class="kit-awards"><div class="kit-lockers">'+stages.map((key,i) => {
      const access = reachable().includes(key);
      const won = trophies.has(key);
      return button('data-visit="'+key+'"', '<b>'+(won ? '★':'☆')+'</b><strong>'+locations[i]+'</strong><small>'+
        (won ? Excursions.souvenirs[key] : access ? Excursions.names[key]+' →' : 'Not visited')+'</small>',won,!access);
    }).join('')+'</div><div class="kit-shelf"><h3>Press badges · '+badges.size+'/'+Object.keys(milestones).length+'</h3>'+
      button('data-suit',unlocked ? 'Undercover outfits · '+(document.body.classList.contains('undercover')?'On':'Off') : 'Solve a room for outfits',document.body.classList.contains('undercover'),!unlocked)+
      '</div><div class="kit-pins">'+Object.entries(milestones).map(([key,[name,hint]]) =>
      '<div class="'+(badges.has(key)?'earned':'')+'"><b aria-hidden="true">★</b><span>'+name+'<small>'+hint+'</small></span></div>').join('')+'</div></div>';
  }
  // Lay the cable in local CSS pixels. A loose plug parks in the middle
  // gutter, never against an unselected (or unfiled) clue.
  let cordObserver;
  function connectCord() {
    cordObserver?.disconnect();
    const svg = panel.querySelector('.wire-cord svg');
    if (!svg) return;
    const ends = Array.from(panel.querySelectorAll('.wire-file'), column =>
      column.querySelector('[aria-pressed="true"], .wire-proof'));
    if (!ends.some(Boolean)) return;
    function trace() {
      const {top,width,height} = svg.getBoundingClientRect();
      const [[x,y],[u,v]] = ends.map((card,side) => {
        if (!card) return [width/2, height-10];
        const rect = card.getBoundingClientRect();
        return [side ? width-3 : 3, rect.top + rect.height/2 - top];
      });
      const mid = width/2;
      svg.innerHTML = `<path d="M${x} ${y} C${mid+8} ${y} ${mid-8} ${v} ${u} ${v}" fill="none" stroke="#823327" stroke-width="6"/>` +
        [[x,y],[u,v]].map(([cx,cy],i) =>
          `<circle cx="${cx}" cy="${cy}" r="7" stroke="#532920" stroke-width="2" fill="${ends[i]?'#f2502e':'#e1b460'}"/>`).join('');
    }
    trace();
    cordObserver = new ResizeObserver(trace);
    for (const el of panel.querySelectorAll('.wire-cord, .wire-file > *')) cordObserver.observe(el);
  }
  function transmission() {
    const row = reels[channel], done = solved(channel), pair = state.wire[channel] || [];
    const strip = row.cards.map((ids,side) => {
      const where = exhibits.get(ids[0]).room;
      const show = ids.filter(id => filed(id));
      return '<div class="wire-file"><strong>'+locations[stages.indexOf(where)]+'</strong>'+
        (done ? '<div class="wire-proof">'+evidencePhoto(where,pair[side])+'<b>'+row.marks[side]+'</b></div>' :
          show.length ? show.map(id => button('data-connect="'+id+'" data-end="'+side+'"',
            evidencePhoto(where,id)+'<span>'+exhibits.get(id).name+'</span>',pair[side]===id)).join('') :
          '<p>File clues here to bring them to the switchboard.</p>')+'</div>';
    });
    return '<div class="wire-play"><div class="wire-deck"><small>Intercepted calls · '+count()+'/3</small>'+
      reels.map((r,i) => button('data-reel="'+i+'"', '<i></i> 0'+(i+1)+' &nbsp; '+r.title, i===channel).replace('data-reel=', 'data-lit="'+solved(i)+'" data-reel=')).join('')+
      '<div class="wire-tape" aria-hidden="true"><i></i><i></i></div>'+
      button('data-endings', state.wire.edition ? 'Revisit decision' : 'Trace caller →',false,count()<3)+'</div>'+
      '<div class="wire-case"><h3>'+row.title+'</h3><p>'+row.tape+'</p><div class="wire-plugs">'+strip[0]+
      '<div class="wire-cord"><svg aria-hidden="true"></svg></div>'+strip[1]+
      '</div><div class="wire-feedback" role="status">'+(done ? '<b>'+row.result+'. </b>'+row.reveal : feedback ||
        (pair.some(Boolean) ? 'One end plugged in. Find the other half of the story.' : 'Connect a filed clue from each case. You can leave one end plugged in.'))+
        (channel === 1 && done ? button('data-compare','Compare margins →') : '')+'</div></div></div>';
  }
  function margins() {
    const sample = tab === 'sample';
    const sheet = (title, type, names) => `<article class="wire-sheet">
      <small>${title}</small><h4>${type}</h4>
      ${names.map(name => `<i>${name}</i>`).join('')}
      <span role="img" aria-label="Crescent scratch in the lower right margin"></span>
    </article>`;
    return `<div class="wire-inspect">
      <h3>${sample ? 'Who’s been calling Line 2?' : 'Look below the last signature.'}</h3>
      <div class="wire-sheets">
        ${sheet('Quality Learing Center','Sign-in sheet',Array(3).fill('Kid McChildface'))}
        ${sheet('Sunny Days','Meal register',['Blanche D.','Dorothy Z.','Rose N.'])}
        ${sample ? sheet('Headquarters','Blank copy',[]) : ''}
      </div>
      <p role="status">${feedback || (sample ? 'Timmy ran a blank page through the machine. It came out like this.' :
        tab === 'trace' ? 'Timmy, can you run a blank sheet through the office machine?' : 'David folds back the corners. “Somebody left a calling card.”')}</p>
      <div class="wire-actions">
        ${tab === 'compare' ? button('data-return','Back to the calls') :
          (sample ? button('data-guess="timmy"','Timmy') + button('data-guess="copier"','The copier') + button('data-guess="boss"','Swindlah') :
            button('data-blank','Ask Timmy for a blank copy')) + button('data-skip-trace','Read the original tip')}
      </div>
    </div>`;
  }
  function headline() {
    return '<div class="wire-choice"><small>Line traced &nbsp; / &nbsp; HQ supply closet</small><h3>“Please remove original.”</h3>'+
      '<p>Timmy lifts the phone. A warm sheet slides out of the copier. <em>I kept a fourth copy of every fake bill. I tried to tell you in March. You kept hitting Cancel.</em></p>'+
      '<p>“It’s our copier,” Nick whispers. David takes off his hat. “Do we read it its rights or its warranty?”</p>'+
      '<div>'+clips.slice(1).map((c,i) => button('data-byline="'+(i+1)+'"', '<strong>'+c.name+'</strong><small>'+c.title+'</small>',state.wire.edition===i+1)).join('')+'</div>'+
      '<p role="status">'+(state.wire.edition ? clips[state.wire.edition].story : 'Your choice changes the front page and who calls you on the next job.')+'</p></div>';
  }
  function draw(focus) {
    panel.innerHTML = '<div class="wire-shell"><div class="wire-head"><h2>Line 2</h2>'+
      button('data-tab="wire"','Switchboard',tab!=='map' && tab!=='kit')+
      button('data-tab="map"','City map',tab==='map')+button('data-tab="kit"','Souvenirs',tab==='kit')+
      button('data-voice','Device voices · '+(CastAudio.available ? CastAudio.enabled?'On':'Off':'Unavailable'),CastAudio.enabled,!CastAudio.available)+
      '<button data-hang aria-label="Hang up">×</button></div>'+
      (tab==='map' ? CityMap.draw({unlocked:reachable(),won:[...trophies]}) :
       tab==='kit' ? concessions() : tab==='press' ? headline() : tab==='wire' ? transmission() : margins())+'</div>';
    connectCord();
    (focus && panel.querySelector(focus) || panel.querySelector('[data-hang]')).focus({preventScroll:true});
  }
  function open() {
    if (Wire.active || CaseCinema.active || state.phase === 'title' || (!state.finished && (!canToggleBoard() || getActiveDialog()))) return;
    oldFocus = document.activeElement;
    WalkScene.cancel();
    track();
    tab = state.wire.edition ? 'press' : count() === 3 ? 'trace' : 'wire';
    channel = reels.findIndex((r,i) => !solved(i) && r.answer.every(id => filed(id)));
    if (channel < 0) channel = Math.max(0,reels.findIndex((r,i) => !solved(i)));
    feedback = '';
    panel.classList.remove('hidden');
    playSfx('receiver');
    draw();
  }
  function close() {
    cordObserver?.disconnect();
    panel.classList.add('hidden');
    CastAudio.stop();
    if (state.finished) { FrontPage.compose(); edition(); }
    oldFocus?.focus({preventScroll:true});
    playSfx('select');
  }
  panel.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;
    const d = target.dataset;
    if ('hang' in d) return close();
    if ('visit' in d) {
      if (!reachable().includes(d.visit)) return;
      close();
      Excursions.open(d.visit);
      return;
    }
    let focus, speech = '', speaker = 'David', sound = 'select';
    feedback = '';
    if (d.tab) { tab = d.tab; focus = '[data-tab="'+tab+'"]'; }
    if ('voice' in d) { CastAudio.toggle(); focus = '[data-voice]'; speech = 'Testing, one, two. Nick, stop eating the evidence.'; }
    if ('suit' in d) {
      const enabled = document.body.classList.toggle('undercover');
      setStoredValue('nick-david-suit',enabled?'yes':'no');
      window.Life?.wardrobe?.();
      focus = '[data-suit]';
    }
    if ('compare' in d && solved(1)) { tab = 'compare'; focus = '[data-return]'; }
    if ('return' in d) { tab = 'wire'; focus = '[data-compare]'; }
    if (count() === 3) {
      if ('endings' in d) {
        tab = state.wire.edition ? 'press' : 'trace';
        focus = state.wire.edition ? '[data-byline]' : '[data-blank]';
      }
      if ('blank' in d) { tab = 'sample'; focus = '[data-guess]'; sound = 'paper'; }
      if ('skipTrace' in d || d.guess === 'copier') {
        tab = 'press';
        focus = '[data-byline]';
        sound = 'stamp';
        speech = 'It’s our copier. Do we read it its rights or its warranty?';
      } else if (d.guess) {
        feedback = d.guess === 'timmy' ? 'Timmy was on the other line. What left the same mark on a blank sheet?' :
          'Swindlah never set foot in HQ. Look at what the three pages have in common.';
        focus = '[data-guess="' + d.guess + '"]';
        sound = 'paper';
      }
    }
    if ('reel' in d) {
      channel = +d.reel;
      sound = 'tape';
      focus = '[data-reel="'+channel+'"]';
      speech = reels[channel].tape;
      speaker = 'Caller';
    }
    if (d.connect) {
      const pair = state.wire[channel] ||= [null,null];
      pair[d.end] = d.connect;
      focus = '[data-connect="'+d.connect+'"]';
      if (solved(channel)) {
        sound = 'stamp';
        speech = reels[channel].reveal;
        focus = channel === 1 ? '[data-compare]' : count() === 3 ? '[data-endings]' : '[data-reel="'+channel+'"]';
      } else if (pair.every(Boolean)) {
        feedback = ['Neither shellfish nor yachts make good school supplies. Which expenses did they disguise?',
          'Both groups had to sign in. Check the handwritten names.', 'Start with two sets of financial records. The glowing arrows don’t leave ink.'][channel];
        sound = 'paper';
      }
      saveGame();
    }
    if ('byline' in d && count()===3) {
      state.wire.edition = +d.byline;
      sound = 'stamp';
      saveGame();
      focus = '[data-byline="'+d.byline+'"]';
    }
    CastAudio.stop();
    playSfx(sound);
    draw(focus);
    if (speech) CastAudio.say(speaker,speech);
  });
  function readEdition() {
    try {
      const saved = sanitizeSave(JSON.parse(getStoredValue(editionKey)));
      if (saved?.phase === 'complete') return saved;
    } catch { /* Unreadable archive. The live save is independent. */ }
    return null;
  }
  $('pastEdition').classList.toggle('hidden', !readEdition());
  $('pastEdition').addEventListener('click',()=>{
    const last = readEdition();
    if (!last) return;
    closeCredits();
    resetWorldState();
    applySave(last);
    showEnding({archive:true});
  });
  $('wireButton').addEventListener('click',open);
  $('lateEdition').addEventListener('click',open);
  $('caseMode').addEventListener('click',() => {
    detective = !detective;
    $('caseMode').setAttribute('aria-pressed',String(detective));
    $('caseMode').textContent = detective ? 'Detective · No hints' : 'Classic · Hints on';
  });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || CaseCinema.active || window.AfterHours?.active) return;
    if (e.key.toLowerCase() === 'l' || (Wire.active && e.key === 'Escape')) {
      if (Wire.active) close();
      else if (!getActiveDialog() || state.finished && !window.Excursions?.active) open();
      else return;
      e.preventDefault(); e.stopImmediatePropagation();
    }
  }, true);
  document.body.classList.toggle('undercover',trophies.size > 0 && getStoredValue('nick-david-suit')==='yes');
  $('returnDive').classList.toggle('hidden',!badges.has('press'));
  return { restore, render, track, edition, ring, open, award, get active(){return !panel.classList.contains('hidden');}, get detective(){return detective;} };
})();
