/* Optional investigations for the Hotline Herald. Only a supported conclusion
   earns a clipping. The order of the pins and the order of discovery are free. */
const Deductions = (() => {
  const facts = {
    signin: 'Fifty names, one hand',
    note: 'Invent kids for the audit',
    toys: 'Still factory wrapped',
    'empty-photo': 'Last week, zero kids',
    receipts: 'Twelve dinners under “crayons”',
    'stock-dogs': 'Same dog on three sites',
    kennels: 'No bowls, just webs',
    food: 'No kibble or cans',
    boat: '“Enrichment” at a marina',
    ledger: 'Donation to Marina Vista',
    'bingo-banner': 'Bingo three years ago',
    'meal-trays': 'Undisturbed dust',
    medicare: '100 meals billed daily',
    attendance: 'Sitcom cast on repeat',
    kitchen: 'Webs across the hatch',
    'master-ledger': 'Three fronts list SW‑001',
    'money-monitor': 'Swindlah gets three wires',
    'secret-lair': 'Three companies billed for fog'
  };
  const cases = {
    daycare: [
      { id:'roll', lead:'Who wrote the roll?', pairs:[['signin','note']],
        tip:'Find the handwriting, then the writer’s to-do list.',
        question:'What explains both the handwriting and the note?',
        options:['A clerk signed in a busload of late arrivals.', 'The center padded its roll for the audit.', 'A clerk recopied last year’s enrollment list.'],
        reasons:['One pen, sure. Where does the note mention a bus?', '', 'Copying would explain the penmanship. Why the reminder to invent anyone?'],
        headline:'Local pen raises fifty children',
        copy:'A reminder to invent children for the audit explains the matching signatures. The pen has requested every other weekend off.' },
      { id:'supplies', lead:'What did the kids get?', pairs:[['toys','receipts'],['empty-photo','receipts']],
        tip:'Compare the school’s spending with evidence of children at play.',
        question:'What can we prove about the daycare budget?',
        options:['The school billed for snacks it never served.', 'Twelve children ate lunch off site.', 'A dinner bill passed as art supplies.'],
        reasons:['We don’t know who ate. Check the label hiding those dinners.', 'Twelve plates, yes. Twelve children? Show me one.', ''],
        headline:'Crayons come with drawn butter',
        copy:'With little sign of children, investigators checked the art budget. The lobster shop recommends a nice dry white with the burnt sienna.' }
    ],
    charity: [
      { id:'model', lead:'Does the poster dog live here?', pairs:[['stock-dogs','kennels'],['stock-dogs','food']],
        tip:'Look at the picture. Where would its subject sleep or eat?',
        question:'What can we report about that smiling dog?',
        options:['The reused photo can’t establish residency.', 'Three shelters advertised him for adoption.', 'He was adopted before our visit.'],
        reasons:['', 'Three unrelated sites share a picture. Are any of them adoption listings?', 'An empty kennel tells us who’s here today. Show me the adoption papers.'],
        headline:'Rescue dog also available as a JPEG',
        copy:'The shelter offered no signs of a resident to match its stock photo. Asked to fetch, the dog opened in a new tab.' },
      { id:'marina', lead:'Who got fed first?', pairs:[['boat','food'],['ledger','food'],['boat','kennels']],
        tip:'Trace a purchase. What did the dogs go without?',
        question:'Which spending priority can we document?',
        options:['Chad spent the food budget on more kennels.', 'A marina got paid while basic care went wanting.', 'The rescue paid to ferry dogs between shelters.'],
        reasons:['Check what “kennel enrichment” bought. Does it have a roof or a rudder?', '', 'A payment to a marina doesn’t put dogs on board. Any sign of passengers?'],
        headline:'Rescue floats a new priority',
        copy:'The marina got business while the kennels lacked the basics. Chad insists he was shopping for a good little buoy.' }
    ],
    seniors: [
      { id:'service', lead:'Did lunch leave the kitchen?', pairs:[['medicare','kitchen'],['medicare','meal-trays']],
        tip:'Compare the daily billing with the route a plate would take.',
        question:'What can we verify about those lunches?',
        options:['The center billed twice for every serving.', 'An outside caterer delivered boxed lunches.', 'Daily bills continued despite signs of disuse.'],
        reasons:['Repeated daily charges, yes. Two charges for a single plate? Try again.', 'Possible, but we’re short a caterer, a delivery slip and a hundred boxes.', ''],
        headline:'Lunch service leaves dust undisturbed',
        copy:'A hundred daily meals went on the books without disturbing the serving area. The health inspector has awarded the dust a perfect attendance pin.' },
      { id:'rerun', lead:'What’s playing on repeat?', pairs:[['bingo-banner','attendance']],
        tip:'Look for a date for the event and a list of who attended.',
        question:'What do we know about bingo attendance?',
        options:['Neither record verifies a recent crowd.', 'The same three guests play every week.', 'The last game was three years ago.'],
        reasons:['', 'Regulars on television, yes. Check whether any real guest signed in.', 'That dates the banner. It can’t tell us when the last ball dropped.'],
        headline:'Bingo night enters syndication',
        copy:'A three-year-old banner and a copied sitcom cast list do little to prove turnout. Carl still wants to know who keeps laughing after every sentence.' }
    ],
    finale: [
      { id:'direction', lead:'Where did the cash land?', pairs:[['master-ledger','money-monitor']],
        tip:'Match the shared account code to the wires on the screen.',
        question:'Which way did the money move?',
        options:['Swindlah paid grants to all three fronts.', 'Swindlah received money from all three.', 'One front routed cash through the other two.'],
        reasons:['Check the arrows. Is SW-001 sending or receiving?', '', 'A relay would leave a trail from one front to another. Count the destinations.'],
        headline:'Three deposit slips, one very deep pocket',
        copy:'The transfer trail ends at Swindlah’s account. Asked about the money, his tailor recalls letting the trousers out six times.' },
      { id:'fog', lead:'Who got the fog bill?', pairs:[['secret-lair','master-ledger'],['secret-lair','money-monitor']],
        tip:'Compare the bill for atmosphere with a list of businesses.',
        question:'Which claim about the fog can we print?',
        options:['The fronts tied to SW-001 were all billed.', 'Each front paid a third of the invoice.', 'Swindlah reimbursed the three businesses.'],
        reasons:['', 'Three names on a bill don’t tell us how they split the check.', 'A refund needs a return trip. Look for a transfer back to a business.'],
        headline:'Tower bills three fronts for thin air',
        copy:'All three fronts tied to SW-001 were billed for lair fog. A supplier says Swindlah also asked for a cloud of plausible deniability.' }
    ]
  };
  const stories = Object.values(cases).flat();
  function find(room, first, second) {
    return cases[room]?.find(s => s.pairs.some(([a,b]) =>
      (a === first && b === second) || (a === second && b === first)));
  }
  function available(story, found) {
    return story.pairs.find(pair => pair.every(id => found?.has(id)));
  }
  function restore(raw, collected, finaleFound) {
    const saved = new Set(Array.isArray(raw) ? raw : []);
    const valid = new Set();
    for (const [room, items] of Object.entries(cases)) {
      const found = room === 'finale' ? finaleFound : collected?.[room];
      for (const story of items) {
        if (saved.has(story.id) && available(story, found)) valid.add(story.id);
      }
    }
    return valid;
  }

  // An interesting near miss is still a lead. Point to a kind of evidence,
  // never reveal a hidden exhibit or charge a confrontation strike.
  const nudges = {
    signin:'Whose idea was it to add names before the audit?',
    note:'Find the page where somebody put that idea into practice.',
    toys:'The slide saw no action. Which supplier did?',
    'empty-photo':'No customers in sight. Who still got paid?',
    receipts:'Look for signs the kids actually used this place.',
    'stock-dogs':'A real dog needs a place to sleep and something to eat.',
    kennels:'Where did Chad get his picture of a happy resident?',
    food:'Who got the charity’s money while the pantry went hungry?',
    boat:'A fine ride. What did the dogs go without?',
    ledger:'We know the marina got paid. Check the dogs’ dinner.',
    'bingo-banner':'A very old invitation. Who signed in?',
    'meal-trays':'Look for a daily charge that should have disturbed that dust.',
    medicare:'Where should a hundred lunches leave a trace?',
    attendance:'A rerun of the same guests. How fresh is the entertainment?',
    kitchen:'What did they bill through that serving window?'
  };
  function miss(room, first, second, found) {
    if (!cases[room].some(s => s.pairs.some(pair => pair.includes(first) && pair.every(id => found.has(id))))) {
      return 'Keep that thought. You need another clue from the scene for this one.';
    }
    if (first === 'boat' && second === 'ledger' || second === 'boat' && first === 'ledger') {
      return 'That’s the marina payment you traced. Now show what the dogs went without.';
    }
    return nudges[first];
  }
  return {cases, stories, facts, find, available, restore, miss};
})();
if (typeof module !== 'undefined') module.exports = Deductions;

/* The corkboard and its SVG share a coordinate system, so the red thread
   always meets the pins, including during a drag or a full-screen resize. */
const StoryDesk = (() => {
  const points = [[17,10], [50,9], [83,11], [32,56], [68,55]];
  const triangle = [[24,13], [76,14], [50,55]];
  const pinIcon = '<svg aria-hidden="true" viewBox="0 0 42 26"><path d="M6 19 Q24 22 36 7" stroke="#fff2d4" stroke-width="3" fill="none"/><g stroke="#3a1712" stroke-width="2" fill="#ff6244"><circle cx="6" cy="19" r="5"/><circle cx="36" cy="7" r="5"/></g></svg>';

  function syncIndicator() {
    const room = state.phase === 'case' ? CASES[state.activeCaseIndex]?.id : state.phase;
    const found = room === 'finale' ? state.finaleFound : state.collected[room];
    const ready = !!Deductions.cases[room]?.some(s => !state.deductions.has(s.id) && Deductions.available(s,found));
    if (ready === els.boardButton.hasAttribute('data-scoop')) return;
    els.boardButton.toggleAttribute('data-scoop',ready);
    els.boardButton.title = ready ? 'Link clues for the paper on the evidence board (B)' : 'Open evidence board (B)';
  }

  function mount({file, found, captions, back, updateStats}) {
    const grid = els.boardGrid;
    const room = file.id;
    const stories = Deductions.cases[room];
    const exhibits = file.evidence.filter(e => found.has(e.id));
    const layout = file.evidence.length === 3 ? triangle : points;
    const slots = new Map(exhibits.map((e,i) => [e.id, layout[i]]));
    const earned = story => state.deductions.has(story.id);
    const ready = story => Deductions.available(story, found);
    const pending = () => stories.some(s => !earned(s) && ready(s));
    let first, second, story, drag, suppressClick, tracking;
    grid.innerHTML = `
      <section class="string-desk">
        <div class="cork-frame">
          <div class="pin-surface">
          ${layout.map(([x, y], i) => {
            const pos = 'style="--px:' + x + '%;--py:' + y + '%"';
            const item = exhibits[i];
            if (!item) return '<div class="bare-slot" ' + pos + '>Unfiled</div>';
            return `<button class="pinned-print" data-pin="${item.id}" ${pos}
              aria-pressed="false" title="${item.find.replaceAll('"','&quot;')}">
              <i class="thumbtack" aria-hidden="true"></i>
              ${evidencePhoto(room, item.id)}
              <strong>${captions[item.id]}</strong>
              <span>${Deductions.facts[item.id]}</span>
            </button>`;
          }).join('')}
          <svg class="red-cord" aria-hidden="true" viewBox="0 0 1000 500" preserveAspectRatio="none">
            <path class="cord-rim"/><path class="cord-core"/><path class="cord-fiber"/>
          </svg>
          </div>
        </div>
        <aside class="press-pad">
          <div class="press-nav"><button id="backToFile">‹ Back to file</button><strong></strong></div>
          <div class="press-work" aria-live="polite"></div>
        </aside>
      </section>`;
    const board = grid.querySelector('.pin-surface');
    const cord = grid.querySelector('.red-cord');
    const work = grid.querySelector('.press-work');
    const pins = [...board.querySelectorAll('[data-pin]')];
    const getPin = id => pins.find(p => p.dataset.pin === id);
    const pinAt = event => document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-pin]')?.dataset.pin;
    const focus = selector => grid.querySelector(selector)?.focus({preventScroll:true});
    grid.querySelector('#backToFile').onclick = back;

    function coordinates(pin) {
      return [pin.offsetLeft * 100 / board.clientWidth, pin.offsetTop * 100 / board.clientHeight];
    }
    function draw(a, b, action = '') {
      cancelAnimationFrame(tracking);
      cord.setAttribute('class','red-cord ' + action);
      let d = '';
      if (a && b) {
        const [x,y] = coordinates(getPin(a)), [u,v] = Array.isArray(b) ? b : coordinates(getPin(b));
        d = `M${10*x} ${5*y} Q${5*(x+u)} ${2.5*(y+v)+32} ${10*u} ${5*v}`;
      }
      for (const path of cord.children) path.setAttribute('d',d);
    }

    function renderPins() {
      // Pull the linked pair to the top of the board, keeping the string
      // taut between their tacks and clear of every handwritten caption.
      const left = second && slots.get(first)[0] < slots.get(second)[0] ? first : second;
      let spare = 0;
      board.classList.toggle('paired', !!second);
      [...board.querySelectorAll('.pinned-print,.bare-slot')].forEach((pin,i) => {
        const on = [first,second].includes(pin.dataset.pin);
        if (pin.dataset.pin) pin.setAttribute('aria-pressed',String(on));
        const [x,y] = !second ? layout[i] : on ? [pin.dataset.pin === left ? 25 : 75, 8] :
          [layout.length === 3 ? 50 : 17 + 33 * spare++, 59];
        pin.style.setProperty('--px',x+'%');
        pin.style.setProperty('--py',y+'%');
      });
      grid.querySelector('.press-nav strong').textContent = 'Optional · ' + stories.filter(earned).length + '/' + stories.length + ' scoops';
      function follow() {
        if (!board.isConnected || !board.clientWidth) return;
        draw(first,second,second ? 'tied' : '');
        if (second && pins.some(p => p.getAnimations().length)) tracking = requestAnimationFrame(follow);
      }
      follow();
    }

    function prompts(message = '') {
      renderPins();
      const hints = stories.map(s => {
        if (earned(s)) return `<button data-cutting="${s.id}">✓ ${s.headline}</button>`;
        return ready(s) ? `<button data-lead="${s.id}" title="Get a tip">${s.lead}</button>` : '';
      }).join('');
      const title = first ? 'Find a connection' : pending() ? 'Break a story' :
        stories.every(earned) ? 'Hot off the press!' : 'Keep investigating';
      const copy = first ? 'Click a second photo, or click the first to unpin it.' :
        pending() ? 'Click two photos or drag a thread between them. Then pick the conclusion you can prove.' :
        stories.every(earned) ? 'Both stories are in the paper. Pick one to read it again.' :
        'File more clues at the scene to unlock a story. You can return to this folder even after closing the case.';
      work.innerHTML = `
        <div class="press-kicker">The Hotline Herald</div>
        <h3>${title}</h3>
        <p>${copy}</p>
        ${hints ? '<div class="press-leads">' + hints + '</div>' : ''}
        ${first ? `<button class="pull-pin" data-clear>Unpin ${captions[first]}</button>` : ''}
        <p class="press-tip">${message || (first ? exhibits.find(item => item.id === first).find :
          pending() ? 'Guesses are free. Click a question for a tip.' : 'Experiment freely. Your score is safe.')}</p>`;
    }

    function ask() {
      renderPins();
      work.innerHTML = `
        <div class="press-kicker">${captions[first]} + ${captions[second]}</div>
        <h3>${story.question}</h3>
        <div class="press-answers">${story.options.map((text,i) =>
          `<button data-infer="${i}">${text}</button>`).join('')}</div>
        <p class="press-tip">Pick the conclusion the evidence supports.</p>
        <button class="pull-pin" data-clear>Change clues</button>`;
      focus('[data-infer]');
    }

    function clipping(fresh) {
      renderPins();
      const total = state.deductions.size;
      const all = total === Deductions.stories.length;
      work.innerHTML = `
        <div class="news-cutting${fresh ? ' just-printed' : ''}">
          <div class="press-kicker">The Hotline Herald</div>
          <h3>${story.headline}</h3>
          <p>${story.copy}</p>
          <strong class="press-seal">${fresh ? 'In print!' : 'Filed'}</strong>
        </div>
        <p class="press-tip">${all ? 'All eight scoops! A secret classified ad will run in the final edition.' :
          total + ' of ' + Deductions.stories.length + ' scoops for the final edition.'}</p>
        <button class="keep-reporting" data-clear>${pending() ? 'Find another story' : 'Review leads'}</button>`;
      focus('[data-clear]');
    }

    function choose(a,b) {
      if (!a || a === b) return clear();
      first = a;
      second = null;
      story = null;
      playSfx('select');
      if (!b) return prompts();
      story = Deductions.find(room,a,b);
      if (!story) {
        prompts('No link yet. ' + Deductions.miss(room,a,b,found));
        draw(a,b,'snapped');
        getPin(a).focus({preventScroll:true});
        return;
      }
      second = b;
      if (earned(story)) return clipping(false);
      playSfx('key');
      ask();
    }

    function clear() {
      const previous = first;
      first = second = story = null;
      playSfx('select');
      prompts();
      getPin(previous)?.focus({preventScroll:true});
    }

    work.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-clear')) return clear();
      if (button.dataset.lead) {
        work.querySelector('.press-tip').textContent = stories.find(s => s.id === button.dataset.lead).tip;
        playSfx('hint');
        return;
      }
      if (button.dataset.cutting) {
        const saved = stories.find(s => s.id === button.dataset.cutting);
        return choose(...ready(saved));
      }
      if (!story || earned(story) || !button.hasAttribute('data-infer')) return;
      const reason = story.reasons[Number(button.dataset.infer)];
      if (reason) {
        button.classList.add('struck');
        work.querySelector('.press-tip').textContent = reason;
        playSfx('page');
        return;
      }
      state.deductions.add(story.id);
      syncIndicator();
      const saved = saveGame();
      playSfx('clue');
      updateStats();
      clipping(true);
      if (!saved) document.getElementById('deskStatus').textContent = 'Saving blocked. Keep this window open to keep your scoops.';
    });

    board.addEventListener('click', e => {
      const pin = e.target.closest('[data-pin]');
      if (!pin || (suppressClick && e.detail)) return;
      if (first && !second) choose(first,pin.dataset.pin);
      else choose(pin.dataset.pin);
    });
    board.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary) return;
      suppressClick = false;
      const pin = e.target.closest('[data-pin]');
      if (!pin) return;
      drag = {id:pin.dataset.pin, x:e.clientX, y:e.clientY, pointer:e.pointerId};
      pin.setPointerCapture(e.pointerId);
    });
    board.addEventListener('pointermove', e => {
      if (!drag || drag.pointer !== e.pointerId) return;
      if (!suppressClick && Math.hypot(e.clientX-drag.x,e.clientY-drag.y) < 6) return;
      suppressClick = true;
      const target = pinAt(e);
      const box = board.getBoundingClientRect();
      draw(drag.id, target && target !== drag.id ? target :
        [(e.clientX-box.left)*100/box.width,(e.clientY-box.top)*100/box.height]);
    });
    board.addEventListener('pointerup', e => {
      if (drag?.pointer !== e.pointerId) return;
      const a = drag.id, b = pinAt(e);
      drag = null;
      if (!suppressClick) return;
      if (b && b !== a) choose(a,b);
      else renderPins();
    });
    board.addEventListener('lostpointercapture', e => {
      if (drag?.pointer === e.pointerId) { drag = null; renderPins(); }
    });
    prompts();
    (pins[0] || grid.querySelector('#backToFile')).focus({preventScroll:true});
  }
  return {mount, pinIcon, syncIndicator};
})();
