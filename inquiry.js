/* Nick's interviews can recover a second copy of each lab record. The signed
   copy stays in the scene until the player takes it. David's route stays open. */
const Inquiry = (() => {
  const trails = {
    daycare: {
      question:'Who delivered lunch?', paper:'receipts', copy:'signed receipt', claim:1,
      proof:'empty-photo', prop:'gag-juice', backup:'signin',
      tip:'Only the juice driver came that day. He always leaves a pink slip.',
      rumor:'The milkman? He retired when I was in curlers. The first time.',
      note:'Hiccup on repeat. Juice driver leaves a pink slip. Milkman retired. Check cubbies for notes. UV reveals old ink. Shifty loves leather seats.',
      alibi:'That class photo shows all fifty kids at lunch last week. Fresh juice from those very boxes!',
      opening:'What now? I’ve already told you lunch was a roaring success.',
      red:'Question the crayon bill', redReply:'Of course I bought crayons. I used the box to prop up the tape recorder. Oh.',
      deadEnd:'That explains the crayons. What I want to see is a room full of children.',
      corroborate:'Fifty signatures, one pen. Now tell me why no one showed up for lunch.',
      secondChance:'The sign-in sheet should give you fifty names. Assuming she’s learned fifty names.',
      gossip:'She’s ordering a new tape. This one has a child asking for seconds.',
      bluff:'The juice driver gave us his pink slip.', trap:'The milkman taped your lunch rush.',
      slip:'Pink? That traitor! I only asked him to bring me ice for my lobster.',
      caught:'Nice try. The milkman retired. Bring me something with fifty names on it before we talk again.',
      hard:'Still chasing my retired milkman? Let’s see the names on the roll, detective.',
      objection:'What else was supposedly on the table in that picture? Take a good look at the juice.',
      rebuttal:'The photo shows an empty room. Your “fresh” juice expired two years ago.',
      surrender:'Fine. I spent the snack money on lobster. My signed receipt is on the desk. I’ll be in the car.',
      after:'I gave you the bill. Don’t tell me the lobster wants to press charges.',
      quote:'“I spent the snack money on lobster.”', answer:'You signed for the lobster yourself. Your napkin is still in the file.',
      callback:'I was going to share the lobster. With all fifty of my very close imaginary friends.',
      reply:{
        signin:'A sign-in sheet won’t show you who was in the room at lunch.',
        toys:'The playground is outside. My class eats indoors.',
        note:'That’s a reminder for next term. We’re talking about last week.',
        receipts:'That bill doesn’t show you the lunch crowd. The class photographer was there.'
      }
    },
    charity: {
      question:'Was that barking?', paper:'ledger', copy:'signed ledger', claim:1,
      proof:'food', prop:'gag-squeak', backup:'kennels',
      tip:'Two hundred dogs barked in perfect harmony. Then a tape clicked off. The toy salesman brought it. No vet’s ever set foot here.',
      rumor:'That donation jar? I watched the clerk fill it with receipts. I’d follow the squeaking.',
      note:'A toy salesman brought a tape. No visiting vet. Someone made two hundred dogs sound hungry.',
      alibi:'Every morning my dogs wear out that squeaky toy. Then they eat breakfast from our fully stocked shelves!',
      opening:'Back for the breakfast tour? You just missed the stampede.',
      red:'Accuse the jar collector', redReply:'He only brings receipts. I paid for the barking tape out of my own pocket. Er, what tape?',
      deadEnd:'The jar’s a dead end. Let’s see if these dogs eat as well as they bark.',
      corroborate:'We checked every kennel. There isn’t even a single paw print.',
      secondChance:'Tell Chad to check number four. The spider’s been living alone for months.',
      gossip:'Chad asked me to adopt a dog. He offered me a choice of cassette or vinyl.',
      bluff:'The toy salesman sent us the tape.', trap:'Your vet heard the tape skip.',
      slip:'He promised me exclusive rights to that bark! I traded him a weekend on the boat.',
      caught:'A vet? I’ve never hired one. Show me where my dogs sleep before you start talking breakfast.',
      hard:'Still waiting on that imaginary vet? Check the sleeping quarters before we talk.',
      objection:'Empty shelves could mean hungry dogs. How much wear did you see on their favorite toy?',
      rebuttal:'No food. No bowls. We just gave that squeaker the first workout of its life.',
      surrender:'All right. I bought myself a boat with the kennel fund. The signed ledger is behind the donation sign.',
      after:'I gave you the book. You’re not taking the tape too? It helps me sleep.',
      quote:'“I bought myself a boat with the kennel fund.”', answer:'A boat paid for by dogs. You signed the transfer, Captain.',
      callback:'Can I at least keep the tape? I’ve taught it to roll over.',
      reply:{
        'stock-dogs':'That dog has a modeling contract. What do you know about breakfast?',
        boat:'My boat doesn’t eat kibble. My dogs do.',
        kennels:'I said breakfast. Do you eat in bed?',
        ledger:'That’s a list of deposits. Try the pantry.'
      }
    },
    seniors: {
      question:'Who played at lunch?', paper:'attendance', copy:'signed attendance log', claim:0,
      proof:'medicare', prop:'gag-bingo', backup:'meal-trays',
      tip:'I heard a whole room singing along to the piano. Its tuner showed me the “crowd” setting. The bingo caller quit three years ago.',
      rumor:'The candy? I left that bowl there in August. I’m waiting to see what it turns into.',
      note:'The piano has a crowd setting. A tuner still visits. The bingo caller quit three years ago.',
      alibi:'Every meal we bill comes with a live bingo draw. One spin of that cage for every single lunch!',
      opening:'You again? I’ll have you know the cage runs like clockwork.',
      red:'Blame the candy seller', redReply:'That bowl belongs to Carl. I get all my entertainment from a piano roll. I mean, from our diners.',
      deadEnd:'Carl can keep his candy. How many meals did Rick claim went with those bingo games?',
      corroborate:'Carl’s initials are still in the dust on your serving trays.',
      secondChance:'Look for my initials on the trays. I wrote them in August. I won’t say which August.',
      gossip:'I KNEW that piano was in on it. Mind if I question the bench?',
      bluff:'The piano tuner gave us his service log.', trap:'Your bingo caller recorded yesterday’s lunch.',
      slip:'He wrote down what I paid for the applause track? I knew I should have sprung for the deluxe.',
      caught:'Our caller quit three years ago. Try looking at the serving trays before you tell another one.',
      hard:'No more stories from a retired bingo caller. Let’s see the serving trays.',
      objection:'A bill doesn’t tell you if I called a game. Did you try spinning the cage?',
      rebuttal:'A hundred paid meals a day. A hundred spins. That cage is rusted shut.',
      surrender:'I copied the lunch roll from TV. You can take my signed log. It’s on the clipboard by the door.',
      after:'That log was my best work. I did the signatures during the commercial break.',
      quote:'“I copied the lunch roll from TV.”', answer:'You signed off on a cast list. Which of them brought a lunchbox?',
      callback:'I’d have gotten away with it if the piano hadn’t asked for a raise.',
      reply:{
        'bingo-banner':'I like vintage decorations. How many meals did I bill?',
        kitchen:'I said every billed lunch gets a spin. Where do I list the lunches?',
        'meal-trays':'That dust is a side dish. I put the portions on the forms.',
        attendance:'That tells you who signed in. How many meals did I claim?'
      }
    }
  };

  const ids = Object.keys(trails);
  const read = id => state.inquiry?.[id] || {};
  function note(id, fields) {
    state.inquiry ||= {};
    state.inquiry[id] = {...read(id), ...fields};
    saveGame();
  }

  // Never trust a saved accusation by itself. Tie it to the interview and
  // the specific evidence and field observations that made it possible.
  function restore(raw, collected, interviews, observations) {
    const clean = {};
    for (const id of ids) {
      const value = raw?.[id], trail = trails[id];
      if (!value || value.tip !== true || !interviews?.[id]?.witness) continue;
      const record = clean[id] = {tip:true};
      if (!interviews[id].owner) continue;
      for (const k of ['exposed','red','challenged']) if (value[k] === true) record[k] = true;
      if (typeof value.shown === 'string' && collected?.[id]?.has(value.shown)) record.shown = value.shown;
      if (value.route === 'bluff' && !record.exposed) record.route = 'bluff';
      if (value.route === 'proof' && collected?.[id]?.has(trail.proof) &&
          observations?.[id]?.has(trail.prop) && (!record.exposed || collected[id].has(trail.backup))) record.route = 'proof';
      if (record.route && value.labFirst === true && collected?.[id]?.has(trail.paper)) record.labFirst = true;
    }
    return clean;
  }
  function summary(records = state.inquiry) {
    const count = check => ids.filter(id => check(records?.[id] || {})).length;
    return {confessions:count(r => !!r.route), bluffs:count(r => r.route === 'bluff'),
      exposed:count(r => r.exposed), witnesses:count(r => r.tip)};
  }
  function line(person, text, actions, leave) {
    return {speaker:person.lines[0].speaker, avatar:person.avatar, text, actions, leave};
  }
  function nick(text, actions, leave) {
    return {speaker:'Nick', avatar:ASSETS.nik, text, actions, leave};
  }
  function button(id, label, run, kind='') { return {id,label,run,kind}; }
  function current(file) { return state.phase === 'case' && CASES[state.activeCaseIndex] === file; }
  function finish(file) {
    if (!current(file)) return;
    refreshCurrentView();
    const record = read(file.id);
    if (state.detective) return;
    if (pending(file)) {
      showToast('Signed copy released. Pick it up at the scene.');
    } else if (record.tip && !record.route) {
      showToast(record.exposed ? 'Bluff called. Bring backup evidence or use David’s gadget.' :
        record.challenged ? 'Show the owner a filed clue or try David’s gadget.' :
        'Tip saved on the board. Ask the owner to explain.');
    }
  }
  function talk(file, lines) {
    showDialogue(lines, () => finish(file));
  }
  function witness(file) {
    const {id} = file, trail = trails[id], first = !state.interviews[id].witness;
    const record = read(id);
    if (record.route) return talk(file,[line(file.witness,trail.gossip)]);
    if (record.exposed) return talk(file,[line(file.witness,trail.secondChance)]);
    state.interviews[id].witness = true;
    note(id, {tip:true});
    if (id === 'daycare') {
      const delivery = button('juice', 'Who brought the juice?', () => talk(file, [
        line(file.witness, trail.tip), line(file.witness, trail.rumor)
      ]), 'lead');
      const replay = button('replay', 'Listen again', () => Soundstage.listen(), 'lead');
      const cue = line(file.witness, 'Listen.', [replay], 'Next');
      cue.listen = true;
      return talk(file, [cue, nick('That kid hiccups on cue.'),
        {speaker:'David', avatar:ASSETS.david, text:'Ask him to do it without the cassette.',
         actions:[delivery, button('gossip','Any gossip?', () => talk(file, file.witness.lines.slice(3)))], leave:'Keep looking'}]);
    }
    const lines = [line(file.witness, trail.tip), line(file.witness, trail.rumor)];
    if (first) lines.push(...file.witness.lines.slice(3));
    lines.push(nick(state.collected[id].has(trail.paper) ? 'We have the paperwork. Let’s get the owner on record.' :
      'I’ll ask for the original paperwork. David can still check the copy with his gadget.'));
    talk(file, lines);
  }
  function release(file, route, opener = []) {
    const {id} = file, trail = trails[id];
    const filed = state.collected[id].has(trail.paper);
    if (id === 'daycare' && !filed) {
      // Shifty retreats to the sedan on her own. Preserve any ink already found.
      state.firstCase.inspected = state.firstCase.distracted = true;
    }
    note(id, filed ? {route, labFirst:true} : {route});
    playSfx('counter');
    talk(file, [
      ...opener,
      ...(read(id).exposed ? [nick(trail.corroborate)] : []),
      route === 'proof' ? nick(trail.rebuttal) : nick(trail.bluff),
      ...(route === 'bluff' ? [line(file.owner, trail.slip)] : []),
      line(file.owner, filed ? trail.quote.slice(1,-1) + ' You can quote me on that.' : trail.surrender),
      nick(filed ? 'It’s on the record. I can quote that in the confrontation.' :
        'We have a confession. Let’s collect that ' + trail.copy + '.')
    ]);
  }
  function present(file, item) {
    const {id} = file, trail = trails[id], record = read(id);
    const found = state.collected[id];
    if (!found.has(item.id)) return;
    state.interviews[id].owner = true;
    const opener = record.challenged ? [] : [line(file.owner, trail.alibi)];
    const core = item.id === trail.proof || (record.exposed && item.id === trail.backup && found.has(trail.proof));
    const ready = core && state.observations[id].has(trail.prop) && (!record.exposed || found.has(trail.backup));
    if (ready) return release(file, 'proof', opener);
    note(id, {challenged:true, shown:item.id});
    const reply = !core ? trail.reply[item.id] :
      !state.observations[id].has(trail.prop) ? trail.objection : trail.hard;
    talk(file, [...opener, nick(item.find), line(file.owner,reply)]);
  }
  function bluff(file) {
    const {id} = file, trail = trails[id];
    const choices = [
      button('bluff-driver', trail.bluff, () => release(file, 'bluff'), 'risk'),
      button('bluff-decoy', trail.trap, () => {
        note(id, {exposed:true});
        playSfx('stamp');
        talk(file,[nick(trail.trap), line(file.owner,trail.caught),
          nick('They called my bluff. I’ll need extra proof or David’s gadget.')]);
      },'risk')
    ];
    if (id !== 'charity') choices.reverse();
    talk(file,[nick('One shot. If they catch me, I’ll need extra proof. Whose story will they believe?', choices,'Back out')]);
  }
  function challenge(file) {
    const {id} = file, trail = trails[id], record = read(id);
    state.interviews[id].owner = true;
    note(id, {challenged:true});
    if (record.route) return talk(file,[line(file.owner,trail.after)]);
    const actions = file.evidence.filter(item => state.collected[id].has(item.id))
      .map(item => button(item.id,item.name,()=>present(file,item),'proof'));
    if (!record.red) actions.push(button('red', trail.red, () => {
      note(id,{red:true});
      talk(file,[line(file.owner,trail.redReply),nick(trail.deadEnd)]);
    },'rumor'));
    if (!record.exposed) actions.push(button('bluff', 'Try a bluff', () => bluff(file), 'risk'));
    const alibi = line(file.owner,trail.alibi,actions,'Keep looking');
    alibi.caption = record.exposed ? 'Bluff called · Bring extra proof' :
      actions.some(a=>a.kind==='proof') ? 'Show a clue or test a story' : 'Collect an exhibit or try a story';
    talk(file, [alibi]);
  }
  function ask(id, role, item) {
    const file = CASES[state.activeCaseIndex];
    if (!trails[id] || file?.id !== id || !current(file)) return false;
    const record = read(id);
    if (role !== 'owner' || !record.tip || record.route) return false;
    present(file, item);
    return true;
  }
  function decorate(file, role, initial) {
    if (!trails[file.id] || !current(file)) return;
    const trail = trails[file.id], record = read(file.id);
    if (role === 'witness') {
      const label = record.route ? 'Any last gossip?' : record.exposed ? 'They called my bluff' :
        record.tip ? 'Repeat the tip' : trail.question;
      initial.actions = [button('witness', label, () => witness(file), 'lead')];
    } else if (record.tip) {
      if (record.route) initial.text = trail.after;
      else {
        if (record.exposed) initial.text = trail.hard;
        else if (record.shown) initial.text = record.shown === trail.proof ? trail.objection : trail.reply[record.shown];
        else if (record.red || record.challenged) initial.text = trail.opening;
        initial.actions = [button('challenge', 'Test the alibi', () => challenge(file), 'lead')];
      }
    }
  }

  // Reuse the speaking actor and the game's dialogue focus trap. The default
  // Next/Space action on a decision always leaves without risking a bluff.
  function show(line) {
    const controls = els.dialogueNext.parentElement;
    controls.querySelectorAll('[data-inquiry],.inquiry-caption').forEach(el=>el.remove());
    els.dialogueBox.classList.toggle('has-inquiry',!!line.actions);
    if (line.leave) els.dialogueNext.textContent = line.leave;
    if (!line.actions) return;
    if (line.caption) {
      const label = document.createElement('span');
      label.className='inquiry-caption';
      label.textContent=line.caption;
      controls.prepend(label);
    }
    for (const option of line.actions) {
      const el = document.createElement('button');
      el.className='dialogue-next inquiry-' + option.kind;
      el.dataset.inquiry=option.id;
      el.type='button';
      el.textContent=option.label;
      if (option.kind === 'proof') el.insertAdjacentHTML('afterbegin',evidencePhoto(CASES[state.activeCaseIndex].id,option.id));
      el.addEventListener('click',event=>{
        event.stopPropagation();
        if (state.dialogue.lines[state.dialogue.index] !== line || !el.isConnected) return;
        playSfx('question');
        option.run();
      });
      controls.appendChild(el);
    }
  }

  function pending(file) {
    return !!(file && trails[file.id] && read(file.id).route && !state.collected[file.id].has(trails[file.id].paper));
  }
  function hint(file) {
    if (!pending(file) || state.detective) return false;
    const trail = trails[file.id];
    showDialogue([nick('We already have a confession. Take the ' + trail.copy + ' from the scene.')],
      () => pulseHint(trail.paper));
    return true;
  }
  function pickup(file, item) {
    if (!current(file) || !pending(file) || item.id !== trails[file.id].paper) return false;
    if (file.id === 'daycare') state.firstCase = FirstCaseModel.normalize(state.firstCase,true);
    collectEvidence(file,item,true);
    return true;
  }
  function render() {
    if (state.phase !== 'case') return;
    const file = CASES[state.activeCaseIndex];
    if (!pending(file)) return;
    const trail = trails[file.id];
    const el = els.hotspotLayer.querySelector('[data-item-id="' + trail.paper + '"]');
    if (!el) return;
    el.classList.add('signed-copy');
    const text = 'Take ' + trail.copy;
    el.setAttribute('aria-label',text);
    el.querySelector('span').textContent=text;
    document.getElementById('agentGoal').textContent=text + '.';
    document.getElementById('scannerButton').classList.add('hidden');
  }
  function board(file) {
    const record = read(file.id), trail = trails[file.id];
    if (!trail || !record.tip) return '';
    const label = record.route ? (record.route === 'bluff' ? 'Bluff worked' : 'Alibi broken') :
      record.exposed ? 'Bluff called' : 'Witness tip';
    const body = record.route ? trail.quote + (pending(file) ? ' Take the ' + trail.copy + '.' : '') :
      record.exposed ? trail.hard : trail.note;
    const reminder = file.id === 'daycare' && record.exposed && !record.route ?
      ' Look by the cubbies. UV shows old ink. Shifty loves leather seats.' : '';
    return '<p class="inquiry-note"><b>' + label + '</b> ' + body + reminder + '</p>';
  }
  function lead(file) {
    const record = read(file.id);
    if (!record.tip || record.route) return '';
    if (record.challenged) return file.owner.name + ' says “' + trails[file.id].alibi + '”';
    return 'Ask ' + file.owner.name + ' to explain. You can also investigate with David.';
  }
  // A signed pickup also completes the lab state. Only the order in which
  // the two records were filed can prove the player actually did both.
  function exhibit(file) {
    const {id} = file;
    const paper = trails[id]?.paper;
    if (!paper || !state.completedCases.has(id) || !state.collected[id].has(paper)) return null;
    const record = read(id);
    const signed = !!record.route, lab = !signed || !!record.labFirst;
    const label = {receipts:'Receipt', ledger:'Ledger', attendance:'Meal roll'}[paper];
    const method = {receipts:'UV', ledger:'Matched', attendance:'Aligned'}[paper];
    const credit = [lab && method, signed && 'Signed'].filter(Boolean).join(' + ');
    const headlines = Deductions.cases[id].filter(story => state.deductions.has(story.id)).map(story => story.headline);
    return {paper, label, signed, lab, credit, headlines};
  }
  function statement(round) {
    const id = round.source.id;
    return round.index === trails[id]?.claim && !round.follow && read(id).route ? trails[id] : null;
  }
  function verdict(file) {
    const record = read(file.id), trail = trails[file.id];
    if (!record.route && !record.exposed) return file.confront;
    const reply = record.route ? trail.callback : 'I knew you were bluffing. I was really hoping the paperwork was a bluff too.';
    return [...file.confront.slice(0,-1),line(file.owner,reply),file.confront.at(-1)];
  }
  return {restore, summary, ask, decorate, show, render, pending, pickup, hint, board, lead, exhibit, statement, verdict};
})();
if (typeof window !== 'undefined') window.Inquiry = Inquiry;
if (typeof module !== 'undefined') module.exports = Inquiry;
