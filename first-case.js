/* Daycare. Nick finds a way to occupy Shifty while David lifts two lines of ink. */
const FirstCase = (() => {
  const $ = (id) => document.getElementById(id);
  const dock = $("agentDock");
  const bench = $("invoiceBench");
  let armed = false;
  let choosingSubject = false;
  let filter = "visible";
  let tracking = null;
  let inertElements = [];
  let returnFocus = null;
  const goals = {
    witness: "Ask the neighbor what Ms. Shifty is hiding.",
    inspect: "David can examine the suspicious receipts.",
    distract: "What could Nick ask about to get Ms. Shifty away from the desk?",
    scan: "Use David’s scanner on the suspicious receipts.",
    file: "File the restored invoice as evidence.",
    search: "Finish the interviews and evidence trail."
  };
  const hints = {
    witness: ["The neighbor watches everything. That might finally be useful.", "Nick is better at getting people to talk.", "Choose Nick, then talk to Mrs. Busybody."],
    inspect: ["A convincing lie sometimes leaves a mark on the paper.", "David knows what an altered receipt looks like.", "Choose David, click Suspicious Receipts, then Examine the ink."],
    distract: ["Mrs. Busybody knows what can keep the owner talking.", "Look for something with leather seats. Nick can get her to give him a tour.", "Choose Nick, then click the black sedan on the right. She’ll stay occupied."],
    scan: ["Mrs. Busybody mentioned a purple party light. The ink may still be there.", "David’s stapler has a surprisingly useful second function.", "Choose David, use Staple-O-Matic on Suspicious Receipts, choose UV and sweep both altered lines."],
    file: ["The original vendor is visible. Now preserve the evidence.", "A restored receipt belongs in David’s folder.", "Open Suspicious Receipts and choose File restored receipt."],
    search: ["The invoice is secure. Finish checking the scene and talking to both witnesses.", "The neighbor’s cubby tip unlocks another clue. The classroom and playground also tell a story.", "Collect all five clues and interview both people. Then choose Confront Owner."]
  };
  function active() { return state.phase === "case" && state.activeCaseIndex === 0; }
  function currentStep() { return FirstCaseModel.step(state.firstCase, state.interviews.daycare.witness, state.collected.daycare.has("receipts")); }
  function searchGoal() {
    const missing = CASES[0].evidence.find(item => !state.collected.daycare.has(item.id));
    if (missing) return `Investigate ${missing.name}. Press H to reveal the objects in the room.`;
    if (!state.interviews.daycare.owner) return "Choose Nick and interview Ms. Shifty.";
    if (!state.interviews.daycare.witness) return "Choose Nick and interview Mrs. Busybody.";
    return "The evidence is complete. Confront Ms. Shifty.";
  }
  function line(speaker, text) { return { speaker, text, avatar: speaker === "Nick" ? ASSETS.nik : speaker === "David" ? ASSETS.david : speaker === "Mrs. Busybody" ? ASSETS.busybody : ASSETS.shifty }; }
  function canDistract() { return active() && state.firstCase.agent === "nik" && currentStep() === "distract"; }

  function render() {
    const enabled = active();
    WalkScene.render();
    dock.classList.toggle("hidden", !enabled);
    $("scannerButton").classList.remove("hidden");
    $("adventureConfront").textContent = "Confront Owner";
    els.gameScreen.classList.toggle("adventure-active", enabled);
    if (!enabled) {
      armed = choosingSubject = false;
      els.stage.classList.remove("scanner-armed", "shifty-distracted", "choosing-subject");
      Adventure.render();
      return;
    }
    const p = state.firstCase;
    $("agentNik").setAttribute("aria-pressed", String(p.agent === "nik"));
    $("agentDavid").setAttribute("aria-pressed", String(p.agent === "david"));
    $("agentGoal").textContent = currentStep() === "search" ? searchGoal() : goals[currentStep()];
    $("scannerButton").classList.toggle("hidden", p.restored || canDistract());
    $("scannerButton").disabled = p.agent !== "david";
    $("scannerButton").setAttribute("aria-pressed", String(armed));
    $("scannerButton").textContent = armed ? "Cancel scanner" : "Staple-O-Matic";
    $("distractButton").classList.toggle("hidden", !canDistract());
    $("distractButton").setAttribute("aria-pressed", String(choosingSubject));
    $("distractButton").textContent = choosingSubject ? "Cancel distraction" : "Distract Ms. Shifty";
    els.stage.classList.toggle("choosing-subject", choosingSubject);
    $("agentStatus").textContent = state.inquiry?.daycare?.route ? "Shifty signed her statement." : p.distracted ? "Shifty: explaining her sedan. At length." : p.agent === "nik" ? "Nick · conversation & distraction" : "David · documents & gadgets";
    const ready = state.collected.daycare.size === CASES[0].evidence.length && state.interviews.daycare.owner && state.interviews.daycare.witness;
    if (ready) $("agentGoal").textContent = "The evidence is complete. Time to confront Ms. Shifty.";
    $("adventureConfront").classList.toggle("hidden", !ready);
    els.stage.classList.toggle("scanner-armed", armed);
    els.stage.classList.toggle("shifty-distracted", p.distracted);
    const receipt = els.hotspotLayer.querySelector('[data-item-id="receipts"]');
    if (receipt && !state.collected.daycare.has("receipts")) {
      const label = p.restored ? "File restored receipt" : "Suspicious Receipts";
      receipt.setAttribute("aria-label", armed ? "Scan suspicious receipts" : label);
      receipt.querySelector("span").textContent = armed ? "Scan these receipts" : label;
      receipt.classList.toggle("scanner-target", armed);
    }
    Inquiry.render();
  }
  function selectAgent(agent) {
    if (!WalkScene.enabled() || getActiveDialog() || CaseCinema.active || WalkScene.busy) return;
    WalkScene.cancel();
    if (typeof FieldKit !== "undefined") FieldKit.clear();
    state.firstCase.agent = agent;
    armed = false;
    render(); saveGame(); playSfx("select");
    flashAgent(agent);
  }
  function flashAgent(agent) {
    const button = $(agent === "nik" ? "agentNik" : "agentDavid");
    button.classList.remove("agent-arrival"); void button.offsetWidth; button.classList.add("agent-arrival");
  }
  function interceptEvidence(item) {
    if (!active()) return false;
    if (Inquiry.pickup(CASES[0], item)) return true;
    if (armed && item.id !== "receipts") {
      showDialogue([line("David", "The stapler detects altered ink, not existential problems. Let's try the receipts.")]);
      return true;
    }
    if (item.id !== "receipts" || state.collected.daycare.has("receipts")) return false;
    if (state.firstCase.agent !== "david") {
      showDialogue([line("Nick", "Something's been written over. David does the tiny-print detective work. I do the regrettable conversations.")]);
      return true;
    }
    if (armed && FirstCaseModel.canScan(state.firstCase, state.interviews.daycare.witness)) {
      playSfx("scan");
      WalkScene.scan(openBench);
    } else openBench();
    return true;
  }
  function interceptTalk(role) {
    if (!active()) return false;
    if (state.firstCase.agent === "david") {
      showDialogue([line("David", "People are less cooperative than spreadsheets. Nick should handle this conversation.")]);
      return true;
    }
    if (role === "owner" && state.inquiry?.daycare?.tip) return false;
    if (role === "owner" && canDistract()) {
      showDialogue([line("Ms. Shifty", "I can spare ten seconds. Unless it’s about something I love.")], () => chooseSubject(true));
      return true;
    }
    if (role === "witness" && state.interviews.daycare.witness) {
      const repeat = line("Mrs. Busybody", state.firstCase.distracted
        ? "She’s only on the cup holders. You’ve got another forty minutes."
        : "A purple light for the papers. Leather seats for the lady. I really ought to invoice you two.");
      Inquiry.decorate(CASES[0],role,repeat);
      showDialogue([repeat]);
      return true;
    }
    if (role === "owner" && state.firstCase.distracted) {
      showDialogue([line("Ms. Shifty", "The driver’s seat has seven memory settings."), line("Nick", "Does one remember where all the children went?")]);
      return true;
    }
    return false;
  }
  function chooseSubject(on) {
    if (!canDistract() || WalkScene.busy || getActiveDialog()) return;
    WalkScene.cancel(); FieldKit.clear();
    choosingSubject = on;
    render(); FieldKit.render(); playSfx("select");
  }
  function trySubject(id, hurry) {
    if (!canDistract() || (!choosingSubject && id !== "gag-sedan")) return false;
    if (id === "gag-sedan") {
      WalkScene.approach(id, distract, hurry);
      return true;
    }
    const exchanges = {
      "gag-juice": ["What vintage is the juice?", "June. I prefer not to say which June."],
      "gag-crayons": ["Tell me about your favorite color.", "Cashmere beige. With contrast stitching."],
      toys: ["Would you mind showing me the slide?", "Only if you agree to keep the plastic on."],
      signin: ["Which of the fifty children is your favorite?", "Let me check my spelling first."],
      "empty-photo": ["Who took the class photo?", "The timer. Very good with children."],
      note: ["Could you give me a tour of the cubbies?", "That’s private correspondence. I have a lot of pen pals."],
      receipts: ["Do you happen to keep receipts?", "Yes. Right here where I can see them."]
    };
    const [ask, answer] = exchanges[id] || ["What do you love about your job?", "The commute."];
    WalkScene.approach("owner", () => showDialogue([line("Nick", ask), line("Ms. Shifty", answer),
      line("David", state.detective ? "She’s still watching the desk." :
        "Still at her desk. What did Mrs. Busybody say had leather seats?")]), hurry);
    return true;
  }
  function distract() {
    if (!canDistract()) return;
    choosingSubject = false;
    FieldKit.gag("gag-sedan");
    render();
    showDialogue([
      line("Nick", "Those seats look like vinyl."),
      line("Ms. Shifty", "VINYL? Come here. Feel that. That’s hand-stitched Italian leather."),
      line("Nick", "I’m going to need you to explain every stitch."),
      line("David", "I’ll get the receipts.")
    ], () => {
      state.firstCase.distracted = true;
      state.firstCase.agent = "david";
      armed = false;
      state.interviews.daycare.owner = true;
      state.observations.daycare.add("gag-sedan");
      refreshCurrentView(); saveGame();
      flashAgent("david");
      showToast(state.detective ? "David’s turn." : "David’s turn. Choose Staple-O-Matic, then the receipts.");
    });
  }
  const paper = bench.querySelector(".paper-invoice");
  const altered = {
    vendor: ["LITTLE LEARNERS SUPPLY CO.", "FANCY LOBSTER EMPORIUM"],
    item: ["Crayons & classroom snacks", "Lobster tasting menu × 12"]
  };
  const inkButtons = {};
  for (const [id, lines] of Object.entries(altered)) {
    const title = id === "item" ? "Item" : "Vendor";
    const button = document.createElement("button");
    button.id = "ink" + title;
    button.className = "ink-mark";
    button.innerHTML = '<span></span><span aria-hidden="true"></span>';
    button.firstChild.textContent = lines[0];
    button.lastChild.textContent = lines[1];
    button.addEventListener("click", () => state.firstCase.inspected ? uncover(id) : inspect());
    $("invoice" + title).replaceChildren(button);
    inkButtons[id] = button;
  }
  // Original artwork for the receipt seal, the scanning loupe and the stapler.
  paper.insertAdjacentHTML("beforeend", `
    <div class="ink-lens" aria-hidden="true"></div>
    <svg class="lobster-seal" viewBox="0 0 148 112" fill="#f26742" stroke="#792f21" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <g id="claw"><path d="M58 70Q30 90 24 53L33 51Q39 68 57 60Z"/><path d="M29 57Q-3 44 12 15L24 34L33 20Q48 40 29 57Z"/><path d="M12 30Q11 36 16 42" stroke="#ffcf83" fill="none"/></g>
      <use href="#claw" transform="translate(148 0) scale(-1 1)"/>
      <path d="M59 80Q49 45 74 42Q99 45 89 80L84 89H64ZM74 88C53 82 48 103 67 98L74 105L81 98C100 103 95 82 74 88Z"/>
      <path d="M56 83L43 89M92 83L105 89M56 75L41 79M92 75L107 79M64 45Q41 9 50 12M84 45Q107 9 98 12" fill="none"/>
      <g fill="#fff6c6"><circle cx="64" cy="45" r="9"/><circle cx="84" cy="45" r="9"/></g>
      <g fill="#301c1e" stroke="none"><circle cx="66" cy="46" r="3"/><circle cx="82" cy="46" r="3"/><path d="M59 29L89 29L94 10H54ZM50 29H98V34H50Z"/><path d="M56 60L74 67L92 60V77L74 70L56 77Z"/></g>
      <path d="M59 21H89" stroke="#fbc247" stroke-width="5"/><path d="M69 56Q74 60 79 56" fill="none"/>
    </svg>`);
  bench.querySelector(".stapler-art").outerHTML = `
    <svg viewBox="0 0 316 147" class="stapler-art" role="img" aria-label="Staple-O-Matic ultraviolet scanner">
      <ellipse cx="158" cy="127" rx="139" ry="13" fill="#09151d" opacity=".5"/>
      <g stroke="#12242a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path fill="#0f1d24" d="M44 116H77V130H44ZM246 116H274V130H246Z"/>
        <path fill="#689198" d="M22 109L51 92H262L296 107L293 123H24Z"/>
        <path fill="#355360" d="M23 107H295V123H23Z"/><path stroke="#91bbbe" stroke-width="2" d="M31 112H282"/>
        <path fill="#263842" d="M225 108V61H255L276 108Z"/>
        <g class="scanner-light"><path d="M53 77H202L231 104H28Z" fill="currentColor" stroke="none" opacity=".4"/><path d="M41 103H220" stroke="currentColor" stroke-width="5"/></g>
        <g class="staple-jaw" transform="rotate(-6 245 67)">
          <path fill="#97b3b8" d="M38 52H244V84H46Z"/><path fill="#41606c" d="M55 74H216V84H55Z"/>
          <path d="M20 55Q20 22 44 22L211 25Q241 27 266 57L279 73H21Z" fill="#dc7726"/>
          <path d="M26 48Q28 23 43 21L210 23Q235 24 254 49L263 61H25Z" fill="#ffca42" stroke="none"/>
          <path d="M33 42Q36 29 48 29L182 31" fill="none" stroke="#fff29e" stroke-width="5"/>
          <path d="M62 17Q67 9 91 9L158 10Q178 10 182 22H59Z" fill="#496876"/>
          <rect x="42" y="36" width="154" height="30" rx="8" fill="#213740" stroke-width="3"/>
          <circle class="scanner-light" fill="currentColor" cx="58" cy="51" r="6" stroke-width="2"/>
          <text x="71" y="55" font-size="12.5" font-family="Trebuchet MS, sans-serif" font-weight="bold" fill="#fff6cc" stroke="none">STAPLE-O-MATIC</text>
          <path d="M206 44L212 59M216 44L222 59" stroke-width="3"/>
          <circle cx="248" cy="63" r="16" fill="#819ba5"/><circle cx="248" cy="63" r="10" fill="#cad8cb" stroke-width="2"/><path d="M244 67L252 59"/>
        </g>
      </g>
    </svg>`;
  bench.querySelector(".invoice-header .eyebrow").textContent = "David’s field lab   /   Exhibit 04";
  bench.querySelector(".scanner-console .eyebrow").textContent = "Staple-O-Matic  ·  Mark IV";
  bench.querySelector(".scanner-note").textContent = "Also staples. Technically.";
  $("invoiceInspect").insertAdjacentHTML("afterend", '<button id="invoiceNext" class="primary-button"></button>');
  $("invoiceFilters").insertAdjacentHTML("afterend", '<div class="ink-meter" aria-hidden="true"><span>Vendor</span><span>Purchase</span></div>');

  function openBench() {
    returnFocus = document.activeElement;
    inertElements = [...document.body.children].filter(el => el !== bench && el.tagName !== "SCRIPT").map(el => [el, el.inert]);
    inertElements.forEach(([el]) => { el.inert = true; });
    filter = state.firstCase.ink.length && armed ? "uv" : "visible";
    bench.classList.remove("hidden");
    renderBench();
    focusControl();
  }
  function focusControl() {
    const target = bench.querySelector(".scanner-console .primary-button:not(.hidden)") ||
      (filter === "uv" && paper.querySelector(".ink-mark:not(:disabled)")) ||
      $("invoiceFilters").querySelector("button");
    target.focus();
  }
  function closeBench(restore = true) {
    WalkScene.cancel();
    stopTracking();
    bench.classList.add("hidden");
    inertElements.forEach(([el, previous]) => { el.inert = previous; }); inertElements = [];
    if (restore) {
      if (returnFocus?.isConnected && returnFocus.offsetParent !== null) returnFocus.focus();
      else if (active()) $("agentDavid").focus();
      FieldKit.render();
    }
  }
  function renderBench() {
    const p = state.firstCase, witness = state.interviews.daycare.witness;
    const ready = FirstCaseModel.canScan(p, witness);
    const canUse = armed && ready && !p.restored;
    const lit = canUse && filter === "uv";
    bench.dataset.light = canUse ? filter : "off";
    bench.classList.toggle("restored", p.restored);
    bench.classList.toggle("examined", p.inspected);
    $("invoiceInspect").classList.toggle("hidden", p.inspected);
    $("invoiceNext").classList.toggle("hidden", !p.inspected || p.restored || canUse);
    $("invoiceNext").textContent = ready ? "Use Staple-O-Matic" : !witness ? "Send Nick to the neighbor" : "Let Nick distract her";
    $("invoiceFilters").classList.toggle("hidden", !canUse);
    for (const button of $("invoiceFilters").querySelectorAll("button")) button.setAttribute("aria-pressed", String(filter === button.dataset.filter));
    $("invoiceFile").classList.toggle("hidden", !p.restored);
    const meter = bench.querySelector(".ink-meter");
    meter.classList.toggle("hidden", !canUse && !p.restored);
    Object.entries(inkButtons).forEach(([id, button], i) => {
      const found = p.ink.includes(id);
      meter.children[i].classList.toggle("lit", found);
      button.classList.toggle("revealed", found);
      button.disabled = p.inspected && (!lit || found);
      const action = !p.inspected ? "Examine" : !found && lit ? "Scan" : found ? "Recovered" : "Altered";
      button.setAttribute("aria-label", action + " " + altered[id][Number(found)]);
    });
    let instruction, note;
    if (p.restored) {
      instruction = "Twelve lobster dinners. Four hundred dollars a plate. File the original before she orders dessert.";
      note = "And here I was, worried they’d eaten the crayons.";
    } else if (!p.inspected) {
      instruction = "Two strips of correction fluid. Take a closer look at the print.";
      note = "Four thousand eight hundred dollars. How many colors are in that box?";
    } else if (!witness || !p.distracted) {
      instruction = !witness ? "Somebody painted over two lines. Ask the neighbor what she saw." : "Ms. Shifty is watching the desk. Have Nick pick a subject in the yard that’ll keep her talking.";
      note = !witness ? "Mrs. Busybody has a front-row seat." : "The Staple-O-Matic is many things. Quiet isn’t one of them.";
    } else if (!armed) {
      instruction = "She’s busy with Nick. Switch on the scanner to see what’s under those strips.";
      note = "Good. I can hear him asking about the seat warmers.";
    } else if (lit) {
      instruction = "Drag the light over the two painted lines, or click each one.";
      note = p.ink.length ? (p.ink[0] === "vendor" ? "A lobster emporium. Now what did she buy?" : "Twelve tasting menus. Who picked up the tab?") : "Look for the lettering that glows through the paint.";
    } else if (filter === "heat") {
      instruction = "Heat brings up a greasy thumbprint. Try a different light.";
      note = "Is that clarified butter?";
    } else {
      instruction = state.detective ? "Choose a light filter." : "Which light made the old ink glow at Mrs. Busybody’s party?";
      note = "In ordinary light the lie holds up beautifully.";
    }
    $("invoiceInstruction").textContent = instruction;
    $("invoiceStatus").textContent = note;
  }
  function inspect() {
    state.firstCase.inspected = true;
    renderBench(); render(); saveGame(); playSfx("clue"); focusControl();
  }
  function scan(light) {
    if (!armed || !FirstCaseModel.canScan(state.firstCase, state.interviews.daycare.witness)) return;
    filter = light;
    stopTracking(); renderBench();
    playSfx(filter === "uv" ? "scan" : filter === "heat" ? "gag" : "select");
    if (filter === "uv") focusControl();
  }
  function uncover(id) {
    if (!armed) return;
    const next = FirstCaseModel.reveal(state.firstCase, state.interviews.daycare.witness, filter, id);
    if (next === state.firstCase) return;
    state.firstCase = next;
    if (next.restored) { armed = false; stopTracking(); }
    saveGame(); render(); renderBench();
    playSfx(next.restored ? "stamp" : "key");
    if (next.restored || tracking === null) focusControl();
  }
  function stopTracking() {
    tracking = null;
    paper.classList.remove("lens-visible");
  }
  function aim(event) {
    if (bench.dataset.light !== "uv") return;
    const rect = paper.getBoundingClientRect();
    paper.classList.add("lens-visible");
    paper.style.setProperty("--lens-x", (event.clientX - rect.left) + "px");
    paper.style.setProperty("--lens-y", (event.clientY - rect.top) + "px");
    const down = tracking?.pointer === event.pointerId;
    for (const [id, button] of Object.entries(inkButtons)) {
      const r = button.getBoundingClientRect();
      button.style.setProperty("--beam-x", (event.clientX - r.left) + "px");
      button.style.setProperty("--beam-y", (event.clientY - r.top) + "px");
      if (!down || event.clientX < r.left || event.clientX > r.right) continue;
      if (Math.min(event.clientY, tracking.y) <= r.bottom && Math.max(event.clientY, tracking.y) >= r.top) uncover(id);
      if (!tracking) break;
    }
    if (tracking) tracking.y = event.clientY;
  }
  paper.addEventListener("pointerdown", event => {
    if (bench.dataset.light !== "uv" || !event.isPrimary || event.button !== 0) return;
    tracking = {pointer: event.pointerId, y: event.clientY};
    paper.setPointerCapture(event.pointerId);
    aim(event);
  });
  paper.addEventListener("pointermove", aim);
  paper.addEventListener("pointerleave", () => { if (!tracking) stopTracking(); });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) paper.addEventListener(event, stopTracking);

  function showHint() {
    if (WalkScene.busy || state.detective) return;
    WalkScene.cancel();
    if (Inquiry.hint(CASES[0])) return;
    const step = currentStep(), p = state.firstCase;
    const tier = Math.min(p.hints[step] || 0, 2);
    p.hints[step] = Math.min(tier + 1, 3); saveGame();
    const message = step === "search" ? searchGoal() : hints[step][tier];
    const target = CASES[0].evidence.find(item => message.includes(item.name));
    showDialogue([line(p.agent === "nik" ? "David" : "Nick", message)], () => { if (target) pulseHint(target.id); });
  }
  function gag(id) {
    if (!active() || id !== "gag-crayons") return;
    const burst = document.createElement("div"); burst.className = "crayon-burst"; burst.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 5; i++) { const pencil = document.createElement("i"); pencil.style.setProperty("--i", i); burst.appendChild(pencil); }
    els.sceneWorld.appendChild(burst);
    setTimeout(() => burst.remove(), 2200); playSfx(id);
  }
  $("agentNik").addEventListener("click", () => selectAgent("nik"));
  $("agentDavid").addEventListener("click", () => selectAgent("david"));
  $("scannerButton").addEventListener("click", () => {
    if (!active()) { Adventure.tool(); return; }
    if (state.firstCase.agent !== "david" || !active() || WalkScene.busy) return;
    WalkScene.cancel();
    const nextArmed = !armed;
    if (typeof FieldKit !== "undefined") FieldKit.clear();
    armed = nextArmed; render(); if (typeof FieldKit !== "undefined") FieldKit.render(); playSfx("select");
    if (armed) showToast("Scanner ready. Tap the suspicious receipts. Select again to cancel.");
  });
  $("distractButton").addEventListener("click", () => chooseSubject(!choosingSubject));
  $("adventureConfront").addEventListener("click", AdventureAction);
  function AdventureAction() { Adventure.action(); }
  $("closeInvoice").addEventListener("click", () => closeBench());
  $("invoiceInspect").addEventListener("click", inspect);
  $("invoiceNext").addEventListener("click", () => {
    if (FirstCaseModel.canScan(state.firstCase, state.interviews.daycare.witness)) {
      armed = true; render(); renderBench(); focusControl(); playSfx("select");
      return;
    }
    closeBench(false); selectAgent("nik"); $("agentNik").focus();
    if (canDistract()) chooseSubject(true);
    else WalkScene.approach("witness", () => talkTo(CASES[0], "witness"));
  });
  $("invoiceFilters").querySelectorAll("button").forEach(button => button.addEventListener("click", () => scan(button.dataset.filter)));
  $("invoiceFile").addEventListener("click", () => {
    if (!state.firstCase.restored) return;
    closeBench(false); armed = false;
    collectEvidence(CASES[0], CASES[0].evidence.find(item => item.id === "receipts"), true);
  });
  document.addEventListener("keydown", (event) => {
    if (bench.classList.contains("hidden")) {
      if (WalkScene.enabled() && !getActiveDialog() && !CaseCinema.active && !event.metaKey && !event.ctrlKey && !event.altKey) {
        if (event.key === "1") selectAgent("nik");
        if (event.key === "2") selectAgent("david");
      }
      if (active() && armed && event.key === "Escape" && !getActiveDialog()) { armed = false; render(); }
      return;
    }
    if (event.key === "Escape") { event.preventDefault(); closeBench(); }
    if (event.key === "Tab") {
      const buttons = [...bench.querySelectorAll("button:not(:disabled)")].filter(el => el.offsetParent !== null);
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    event.stopImmediatePropagation();
  }, true);
  return {
    active, render, interceptEvidence, interceptTalk, trySubject, showHint, gag,
    disarm() { armed = choosingSubject = false; },
    get armed() { return armed; }, get choosingSubject() { return choosingSubject; },
    reset() { Adventure.reset(); WalkScene.reset(); closeBench(false); armed = choosingSubject = false; },
    get busy() { return Adventure.busy || WalkScene.busy || !bench.classList.contains("hidden"); }
  };
})();
