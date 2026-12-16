/* Two versions of each alibi. A follow-up hands the floor to David and
   changes which exhibit will hold up. Keep both statements available. */
const Showdown = (() => {
  const floor = els.confrontOverlay;
  const question = document.getElementById("pressWitness");
  const player = document.getElementById("challenger");
  const owner = els.confrontPortrait;
  const number = document.getElementById("claimNumber");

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
    const paper = LensModel.detail(item.id, state.firstCase, true);
    const detail = paper ? `<i class="record-slip" aria-hidden="true"><small>${paper[0]}</small><b>${paper[1]}</b><em>${paper[2]}</em></i>` : "";
    return `<div class="exhibit-frame">${evidencePhoto(source.id,item.id)}${detail}</div><span>${item.name}${rejected ? "<small>Rejected</small>" : ""}</span>`;
  }

  function cast(round, beat, text) {
    const victory = beat === "proved";
    const speaker = round.follow ? "David" : "Nick";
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
    question.hidden = true;
    number.textContent = "On the record";
    cast(round,"proved",round.line.win);
    const proof = document.createElement("figure");
    proof.className = "confront-card proof";
    proof.innerHTML = card(round.source,item,false);
    els.confrontChoices.appendChild(proof);
    const statement = document.createElement("s");
    statement.className = "struck-claim";
    statement.textContent = "“" + round.line.text + "”";
    els.confrontChoices.appendChild(statement);
  }
  function clear() {
    Portraits.clear(player);
    Portraits.clear(owner);
    floor.removeAttribute("data-beat");
  }
  return {stage, exhibits, card, rebut, counter, clear};
})();
