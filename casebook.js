/* Reuse the location art at its authored point of interest for each exhibit. */
function evidencePhoto(room, id) {
  const source = room === FINALE.id ? FINALE : CASES.find(c => c.id === room);
  const [x,y,,,w,h] = WalkScenes[room][id];
  const scale = 100 / Math.max(9, w * 1.2, h * .8);
  const crop = 'background-image:url(' + source.background + ');background-size:' +
    (scale*100) + '% auto;background-position:' +
    clamp((x * scale - 50) / (scale - 1),0,100) + '% ' +
    clamp((y * scale * .5625 - 50) / (scale * .5625 - 1),0,100) + '%';
  return '<i class="exhibit" aria-hidden="true" style="' + crop + '"></i>';
}

(() => {
  const button = document.getElementById('fullScreen');
  button.hidden = !document.fullscreenEnabled;
  button.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { showToast('Full screen is unavailable in this window.'); }
  });
  document.addEventListener('fullscreenchange', () => {
    button.setAttribute('aria-pressed', String(!!document.fullscreenElement));
    button.dataset.tip = document.fullscreenElement ? 'Exit full screen · F' : 'Full screen · F';
    syncSceneGeometry();
  });
  document.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.repeat || e.key.toLowerCase() !== 'f') return;
    if (!button.hidden && !els.gameScreen.classList.contains('hidden') && !getActiveDialog()) button.click();
  });
})();

/* The board opens to the current folder. An exhibit doubles as a question
   when the detectives are standing in that case's location. */
const EvidenceDesk = (() => {
  const files = [...CASES, FINALE];
  const tabs = ['Daycare','Dog rescue','Senior center','The tower'];
  const captions = {
    signin:'Sign-in', toys:'Playground', 'empty-photo':'Classroom', receipts:'Receipts', note:'Note',
    'stock-dogs':'Photo', boat:'Boat', kennels:'Kennels', ledger:'Ledger', food:'Food',
    'bingo-banner':'Banner', 'meal-trays':'Trays', medicare:'Forms', attendance:'Log', kitchen:'Kitchen',
    'master-ledger':'Ledger', 'money-monitor':'Monitor', 'secret-lair':'Invoice'
  };
  const stories = [
    'Fifty kids on the books. No one at recess. Where did the daycare money go?',
    'Two hundred rescue dogs. No barking. Who is taking the donations for a ride?',
    'A hundred lunches a day. Why is the kitchen collecting dust?',
    'Three fronts. One tower. Can we trace the transfers to the person in charge?'
  ];
  let selected, exhibit, linking;
  function start() {
    selected = state.phase === 'case' ? state.activeCaseIndex : state.nextCaseIndex;
    exhibit = null;
    linking = false;
    render();
  }
  function updateStats() {
    els.boardStats.innerHTML = getTotalFound() + '/' + TOTAL_EVIDENCE + ' clues &nbsp; · &nbsp; ' +
      getTotalObservations() + '/' + getObservationTotal() + ' observations &nbsp; · &nbsp; ' +
      state.deductions.size + '/' + Deductions.stories.length + ' scoops &nbsp; · &nbsp; ' +
      getScore() + '/100 <span class="rank-mark">' + getRank() + '</span>';
  }
  function toggleLinks() {
    linking = !linking;
    playSfx('page');
    render();
    if (!linking) document.getElementById('linkClues')?.focus({preventScroll:true});
    document.querySelector('.board-shell').scrollTop = 0;
  }
  document.addEventListener('keydown', event => {
    if (els.boardOverlay.classList.contains('hidden')) return;
    // Safari normally skips buttons when tabbing. Keep the whole case file
    // keyboard-operable and contain focus even after replacing a page.
    if (event.key === 'Tab' && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const controls = [...els.boardOverlay.querySelectorAll('button:enabled')].filter(b => b.offsetParent);
      if (!controls.length) return;
      const current = controls.indexOf(document.activeElement);
      event.preventDefault();
      event.stopPropagation();
      const from = current === -1 && event.shiftKey ? 0 : current;
      controls[(from + controls.length + (event.shiftKey ? -1 : 1)) % controls.length].focus();
      return;
    }
    if (event.key !== 'Escape' || !linking) return;
    event.stopPropagation();
    event.preventDefault();
    toggleLinks();
  }, true);
  function render() {
    // A scene refresh can finish a clue's filing animation or a hint timer
    // while the desk is open. Do not clear pins the player is working on.
    if (linking && els.boardGrid.querySelector('.string-desk')) return;
    const file = files[selected], here = WalkScene.sceneKey() === file.id;
    const found = file === FINALE ? state.finaleFound : state.collected[file.id];
    const people = state.interviews[file.id];
    const observations = state.observations[file.id];
    const filed = [...found].reverse().map(id => file.evidence.find(item => item.id === id)).filter(Boolean);
    const focus = filed.find(item => item.id === exhibit) || filed[0];
    const closed = state.completedCases.has(file.id);
    const pages = els.boardGrid;
    updateStats();
    els.boardTrail.innerHTML = files.map((source,i) => {
      const locked = i > state.nextCaseIndex;
      return '<button data-index="' + i + '" aria-pressed="' + (selected === i) + '"' +
        (locked ? ' disabled' : '') + '><b>0' + (i+1) + '</b> ' +
        (locked ? 'Sealed' : tabs[i]) + (state.completedCases.has(source.id) ? ' ✓' : '') + '</button>';
    }).join('');
    const stack = document.querySelector('.board-shell');
    els.boardTrail.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
      selected = Number(button.dataset.index);
      exhibit = null;
      linking = false;
      playSfx('page');
      render();
      els.boardTrail.querySelector('[aria-pressed=true]').focus({preventScroll:true});
      stack.scrollTop = 0;
    }));
    if (linking) return StoryDesk.mount({file, found, captions, back:toggleLinks, updateStats});
    const scoops = Deductions.cases[file.id];
    const cuttings = scoops.filter(story => state.deductions.has(story.id)).length;
    const playable = scoops.some(story => !state.deductions.has(story.id) && Deductions.available(story,found));
    const lead = closed ? file.bust : !here ? 'Pick up the red phone at HQ to take this case.' :
      (state.detective ? file.subtitle : Inquiry.lead(file) || document.getElementById('agentGoal').textContent);
    const confront = document.getElementById('adventureConfront');
    const ready = here && !closed && !confront.classList.contains('hidden');
    const note = observations.size ? file.gags.filter(g => observations.has(g.id)).map(g => g.name).join(' · ') : '';
    const mugshots = ['witness','owner'].filter(k => file[k]).map(k => {
      const person = file[k], title = k === 'witness' ? 'Witness' : 'Suspect';
      const action = here ? (people?.[k] ? 'Revisit ' : 'Interview ') + person.name : '';
      return `<button class="person" ${here ? 'title="' + action + '" aria-label="' + action + '"' : 'disabled'}>
        <i data-mug="${k}"></i><strong>${person.name}</strong>
        <small>${title}${people?.[k] ? ' ✓' : ''}${here ? ' →' : ''}</small>
      </button>`;
    }).join('');
    pages.innerHTML = `
      <section class="left-file">
        <figure class="site-print"><img alt="" src="${file.background}"><figcaption>${file.title}</figcaption></figure>
        <div class="people">${mugshots}</div>
        ${Inquiry.board(file) || '<p class="brief">' + stories[selected] + '</p>'}
        ${note ? '<small class="noted">Spotted &nbsp; ' + note + '</small>' : ''}
        <button id="linkClues" class="${playable ? 'story-ready' : ''}">
          ${StoryDesk.pinIcon}
          <span>${cuttings === scoops.length ? 'Read clippings' : 'Link clues'}
          <small>${playable ? 'Optional · Break a story' : cuttings === scoops.length ? 'The Hotline Herald' : 'Optional · File more clues'}</small></span>
          <strong>${cuttings}/${scoops.length} scoops ›</strong>
        </button>
      </section>
      <section class="right-file">
        <div class="next-note">${ready ?
          '<strong>Evidence complete</strong><button id="boardConfront">Confront ' + file.owner.name + ' →</button>' :
          '<strong>' + (closed ? 'Case closed' : state.detective ? 'Case brief' : 'Current lead') + '</strong>' + lead}</div>
        <h3>Evidence <small>${found.size} of ${file.evidence.length}</small></h3>
        <div class="photo-strip">${filed.map(item => '<button title="' + item.name + '" aria-label="' + item.name +
          '" aria-pressed="' + (item === focus) + '" data-look="' + item.id + '">' +
          evidencePhoto(file.id, item.id) + '<span>' + captions[item.id] + '</span></button>').join('')}</div>
        <div class="analysis" aria-live="polite">${focus ?
          '<h4>' + focus.name + '</h4><p>' + focus.find + ' ' + focus.analysis + '</p>' +
          (here ? '<button id="questionClue">Ask about this clue →</button>' : '') :
          '<div class="pencil-note">No exhibits yet.</div><p>' + (state.detective ?
            'Interview people and inspect the scene. Your discoveries will appear here.' :
            'Check the scene with the magnifying glass or press H. Your discoveries will appear here.') + '</p>'}
        </div>
      </section>`;
    pages.querySelectorAll('[data-mug]').forEach(el => {
      const role = el.dataset.mug;
      Portraits.set(el, file[role].avatar);
      if (here) el.closest('button').addEventListener('click', () => {
        closeBoard();
        document.getElementById('agentNik').click();
        els.sceneWorld.querySelector('.npc-' + role)?.click();
      });
    });
    document.getElementById('linkClues').addEventListener('click',toggleLinks);
    pages.querySelectorAll('[data-look]').forEach(button => button.addEventListener('click', () => {
      exhibit = button.dataset.look;
      playSfx('select');
      render();
      pages.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    }));
    document.getElementById('boardConfront')?.addEventListener('click', () => {
      closeBoard();
      confront.click();
    });
    document.getElementById('questionClue')?.addEventListener('click', () => {
      closeBoard();
      if (!els.inventoryTrack.querySelector('[data-evidence-id="' + focus.id + '"].selected-topic')) FieldKit.selectEvidence(focus);
      els.sceneWorld.querySelector('.npc-owner')?.focus({preventScroll:true});
    });
  }
  return {start,render};
})();

/* Pull the speaking cel and its registered face into the foreground. Keep the
   stage in place so listeners stay visible and every hit target survives. */
function frameSpeaker(line) {
  const panel = els.dialogueBox;
  const hero = line.speaker === 'Nick' || line.speaker === 'David';
  const speaker = els.sceneWorld.querySelector('.speaking');
  const frame = els.dialoguePortrait;
  panel.dataset.who = line.speaker;
  panel.classList.toggle('close-up', Boolean(speaker));
  panel.classList.add('voiced');
  frame.replaceChildren();
  if (!speaker) return;
  const sprite = hero ? speaker.querySelector('.actor-sprite') : speaker;
  const style = getComputedStyle(sprite, hero ? null : '::before');
  const art = document.createElement('div');
  art.className = 'character-cel';
  art.style.backgroundImage = style.backgroundImage;
  art.style.backgroundPosition = hero ? '100% 100%' : style.backgroundPosition;
  art.style.backgroundSize = style.backgroundSize;
  const face = sprite.querySelector(hero ? '.on-mic' : '.stage-face');
  if (face) art.appendChild(face.cloneNode(true));
  if (speaker.classList.contains('answering')) {
    const receiver = sprite.querySelector('.stage-receiver');
    if (receiver) art.appendChild(receiver.cloneNode(true));
  }
  frame.appendChild(art);
  if (!reducedMotion.matches) {
    art.animate([
      { translate: '-12% 8%', rotate: '-7deg', opacity:.12 },
      { translate:'1% -1%', rotate: '1deg', opacity:1, offset:.75 },
      { translate:'0 0',rotate:'0deg',opacity:1 }
    ], {duration:300,easing:'cubic-bezier(.18,.8,.32,1)'});
  }
}

/* Each conversation has a second line of inquiry. It can lead the detectives
   to a different prop without bypassing the discoveries the case requires. */
const Interview = (() => {
  const questions = {
    daycare: {
      witness: ['Ask about the kids', 'Which car?', 'The black sedan. See that dent? She backed into an imaginary school bus.', 'gag-sedan'],
      owner: ['Ask about the playground', 'Ask about lunch', 'Twelve little bibs. Twelve little forks. A little butter warmer for every child.', 'receipts']
    },
    charity: {
      witness: ['Ask about donations', 'Any deliveries?', 'A fellow rolled up with two hundred bowls. Chad sent him away. Said they all share.', 'food'],
      owner: ['Question the boat', 'Meet a rescue', 'Pick a dog in the photo. I can have it here by Thursday. How good is your printer?', 'stock-dogs']
    },
    seniors: {
      witness: ['Check the attendance log', 'Who runs bingo?', 'Nobody since I called out B-12. They said that was a vitamin, not a number.', 'bingo-banner'],
      owner: ['Ask about bingo', 'Order lunch', 'The chef is observing a moment of silence. Since Tuesday. I can offer you a tray.', 'meal-trays']
    },
    finale: {
      owner: ['Answer Swindlah', 'Ask about the fog', 'It’s a deductible atmosphere. Check the lair invoice. Right under “ominous swivel.”', 'secret-lair']
    }
  };
  const other = document.getElementById('interviewOther');
  function begin(file, role, done) {
    const person = file[role];
    const [primary, second, response, target] = questions[file.id][role];
    const initial = { ...person.lines[0], primary, second };
    Inquiry.decorate(file, role, initial);
    const followup = {speaker:person.lines[0].speaker, avatar:person.avatar, text:response};
    // Keep the witness tip on both routes. Owners give separate alibis.
    const tail = role === 'witness' ? person.lines.slice(3) : [];
    let alternate = false;
    initial.choose = () => {
      alternate = true;
      state.dialogue.lines = [initial, followup, ...tail];
    };
    showDialogue([initial, ...person.lines.slice(1)], () => {
      done?.();
      if (!alternate || state.detective) return;
      const found = file.id === 'finale' ? state.finaleFound : state.collected[file.id];
      if (found.has(target) || state.observations[file.id].has(target)) return;
      const prop = els.sceneWorld.querySelector('[data-item-id="' + target + '"]');
      if (!prop) return;
      const name = prop.getAttribute('aria-label');
      showToast('Follow up on ' + name.toLowerCase() + '.');
      pulseHint(target);
    });
  }
  function show(line) {
    Inquiry.show(line);
    els.dialogueBox.classList.toggle('asking', !!line.choose);
    other.classList.toggle('hidden', !line.choose);
    if (!line.choose) return;
    els.dialogueNext.textContent = line.primary;
    other.textContent = line.second;
  }
  other.addEventListener('click', event => {
    event.stopPropagation();
    const line = state.dialogue.lines[state.dialogue.index];
    if (!line?.choose) return;
    line.choose();
    state.dialogue.typing = false;
    playSfx('select');
    advanceDialogue();
    els.dialogueNext.focus({preventScroll:true});
  });
  return {begin, show};
})();

(() => {
  const button = document.getElementById('musicButton');
  function paintMusic() {
    button.setAttribute('aria-pressed', String(Soundstage.musicEnabled));
    button.dataset.tip = Soundstage.musicEnabled ? 'Music on' : 'Music off';
  }
  paintMusic();
  button.addEventListener('click', () => {
    Soundstage.toggleMusic();
    paintMusic();
    if (state.muted && Soundstage.musicEnabled) showToast('Music is on. Use the speaker to unmute sound.');
  });
})();

document.getElementById('saveAndExit').addEventListener('click', () => {
  if (!saveGame()) {
    document.getElementById('deskStatus').textContent = 'This browser blocked saving. Stay here to keep your progress.';
    return;
  }
  closeBoard();
  returnToTitle();
});

const FrontPage = (() => {
  const printButton = document.getElementById('printReport');
  printButton.addEventListener('click', () => window.print());
  function extras() {
    document.getElementById('cityDesk')?.remove();
    const earned = Deductions.stories.filter(s => state.deductions.has(s.id));
    if (!earned.length) return;
    const count = earned.length, full = count === Deductions.stories.length;
    if (full) earned.push({
      headline:'Classifieds · Help wanted',
      copy:'Seeking one honest accountant. Office with a view, once the fog clears. Apply to Box SW-002. No detectives this time, please.'
    });
    const section = document.createElement('section');
    section.id = 'cityDesk';
    section.innerHTML = `
      <div class="city-rail">
        ${earned.length > 1 ? '<button aria-label="Previous clipping">‹</button>' : ''}
        <strong></strong>
        ${earned.length > 1 ? '<button aria-label="Next clipping">›</button>' : ''}
      </div>
      <div class="city-stories" aria-live="polite">
        ${earned.map(s => '<div><h4>' + s.headline + '</h4><p>' + s.copy + '</p></div>').join('')}
      </div>`;
    const cards = section.querySelectorAll('.city-stories > div');
    function select(i) {
      cards.forEach((card, j) => card.classList.toggle('in-view', i === j));
      section.querySelector('strong').textContent = i === count ?
        'Bonus · Secret ad' : 'Your scoops · ' + (i+1) + '/' + count;
      section.querySelectorAll('button').forEach((button, j) => {
        button.onclick = () => {
          playSfx('page');
          select((i + (j ? 1 : -1) + earned.length) % earned.length);
        };
      });
    }
    select(full ? earned.length - 1 : 0);
    document.getElementById('pressDetail').before(section);
  }
  function compose() {
    const seen = id => Object.values(state.observations).some(items => items.has(id));
    const detail = seen('gag-fog') ? 'The fog machine has been impounded. Police expect everything to clear up by morning.' :
      seen('gag-piano') ? 'The senior center’s piano has been cleared of all charges. It was the only thing still playing there.' :
      seen('gag-award') ? 'Investigators returned the trophy for Most Honest Charity. No one would sign for it.' :
      seen('gag-sedan') ? 'Ms. Shifty was still explaining the leather seats when this edition went to press.' :
      'The hotline stayed quiet for exactly four seconds.';
    const count = getTotalObservations(), total = getObservationTotal();
    document.getElementById('pressQuote').textContent = detail;
    document.getElementById('pressRank').textContent = 'Rank ' + getRank() + '  ·  ' + getScore() + '/100';
    document.getElementById('pressStats').textContent = [
      getTotalFound() + ' clues', count + '/' + total + ' observations',
      state.wrongKeys.size + ' rejected', formatTime(state.seconds)
    ].join('   •   ');
    document.getElementById('pressDetail').textContent = count === total ?
      'Special commendation for investigative reporting. Every lead followed, right down to the candy bowl.' :
      'Tomorrow’s edition   /   Nick & David and the emotional-support submarine';
    extras();
  }
  return { compose };
})();
