/* Two versions of each alibi. A follow-up hands the floor to David and
   changes which exhibit will hold up. Keep both statements available. */
const Showdown = (() => {
  const floor = els.confrontOverlay;
  const question = document.getElementById("pressWitness");
  const player = document.getElementById("challenger");
  const owner = els.confrontPortrait;
  const number = document.getElementById("claimNumber");
  const citation = document.createElement('button');
  citation.id = 'citeStatement';
  citation.hidden = true;
  document.getElementById('wrongCost').after(citation);
  citation.addEventListener('click', () => {
    const round = state.confront;
    if (!round.source || round.locked) return;
    const statement = Inquiry.statement(round);
    if (!statement) return;
    const id = 'signed-statement';
    round.line = {...round.line, evidence:id, win:statement.answer};
    pickEvidence({id,statement},citation);
  });

  // Deal the evidence in a stable order. Don't leak the solution through
  // either the order of discovery or the order of the suspect's claims.
  const orders = {
    daycare: ["toys","note","signin","empty-photo","receipts"],
    charity: ["food","boat","kennels","stock-dogs","ledger"],
    seniors: ["medicare","kitchen","bingo-banner","attendance","meal-trays"],
    finale: ["secret-lair","master-ledger","money-monitor"]
  };
  const exhibits = source => orders[source.id].map(id => source.evidence.find(item=>item.id===id));

  // Give a readable close-up of the actual paperwork, as in the field lens.
  function card(source, item, rejected) {
    if (item.statement) return '<div class="signed-statement"><b>On the record</b><em>' +
      item.statement.quote + '</em></div><span>' + source.owner.name + '</span>';
    const paper = LensModel.detail(item.id, state.firstCase, true);
    const detail = paper ? `<i class="record-slip" aria-hidden="true"><small>${paper[0]}</small><b>${paper[1]}</b><em>${paper[2]}</em></i>` : "";
    return `<div class="exhibit-frame">${evidencePhoto(source.id,item.id)}${detail}</div><span>${item.name}${rejected ? "<small>Rejected</small>" : ""}</span>`;
  }

  function cast(round, beat, text) {
    const victory = beat === "proved";
    const speaker = round.follow ? "David" : "Nick";
    window.CastAudio?.say(victory ? speaker : round.source.owner.name,text);
    floor.dataset.beat = beat;
    Portraits.act(player,{speaker,text},{
      standalone:true, listener:!victory, facing:"right", emotion:victory?"proud":"skeptical"
    });
    Portraits.act(owner,{speaker:round.source.owner.name,text},{
      standalone:true, listener:victory, facing:"left",
      emotion:victory?"alarm":beat==="miss"?"proud":round.follow?"wary":"firm"
    });
  }

  function stage(round) {
    const {source, index, follow, line} = round;
    floor.style.setProperty("--venue", `url("${source.background}")`);
    number.textContent = `Claim ${index + 1} of ${source.claims.length}`;
    question.hidden = false;
    question.disabled = false;
    question.textContent = follow ? "↩  Back to the first statement" : "Ask  ·  " + source.claims[index].followUp.question;
    const statement = Inquiry.statement(round);
    citation.hidden = !statement;
    if (statement) citation.textContent = 'Quote ' + source.owner.name + '  ·  ' + statement.quote;
    cast(round,"claim",line.text);
  }
  question.addEventListener("click", () => {
    const round = state.confront;
    if (!round.source || round.locked) return;
    round.follow = !round.follow;
    playSfx("question");
    renderConfrontClaim();
  });
  function rebut(round, text) {
    cast(round,"miss",text);
  }
  function counter(round, item) {
    citation.hidden = true;
    question.hidden = true;
    number.textContent = "On the record";
    cast(round,"proved",round.line.win);
    const proof = document.createElement("figure");
    proof.className = "confront-card proof";
    proof.innerHTML = card(round.source,item,false);
    els.confrontChoices.appendChild(proof);
    if (item.statement && round.source.id === 'daycare') {
      proof.classList.add('stop-tape');
      const caption = document.createElement('span');
      caption.className = 'tape-stop';
      caption.setAttribute('role','status');
      caption.innerHTML = '<b>■ STOP</b> Click. <i>Click.</i>';
      caption.setAttribute('aria-label','Shifty fumbles for Stop. Click. Click.');
      number.replaceChildren(caption);
      const cue = sound => {
        if (caption.isConnected && !floor.classList.contains('hidden')) playSfx(sound);
      };
      cue('stop-button');
      setTimeout(() => cue('stop-button'), 330);
      setTimeout(() => cue('counter'), 610);
    }
    const statement = document.createElement("s");
    statement.className = "struck-claim";
    statement.textContent = "“" + round.line.text + "”";
    els.confrontChoices.appendChild(statement);
  }
  function clear() {
    citation.hidden = true;
    Portraits.clear(player);
    Portraits.clear(owner);
    floor.removeAttribute("data-beat");
  }
  return {stage, exhibits, card, rebut, counter, clear};
})();
