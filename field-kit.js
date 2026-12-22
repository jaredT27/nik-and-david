/* Transient selections never change evidence, interviews, or saved puzzle progress. */
const FieldKit = (() => {
  const world=document.getElementById('sceneWorld'), status=document.getElementById('walkStatus');
  const cancelButton=document.getElementById('cancelFieldSelection');
  const lens = createFieldLens(world, () => blocked() || WalkScene.moving ||
    !els.caseTransition.classList.contains('hidden'), render);
  let topic=null, hover=null;
  const replies={
    daycare:{
      signin:['Kid McChildface signed in five times. Busy child.','He is one of our most consistent imaginary attendees. I mean exemplary.'],
      toys:['Why is the playground still wrapped?','It is a contactless playground. Very exclusive.'],
      'empty-photo':['An empty classroom. Is this the whole class?','They are all attending remotely. From a very remote location.'],
      receipts:['Fancy Lobster Emporium. For the children?','Fine motor skills. Cracking a claw is educational.'],
      note:['“Invent more children before the audit.” Your note?','Brainstorming. We encourage imagination here.']
    },
    charity:{
      'stock-dogs':['This dog also models for three other charities.','A very entrepreneurial dog.'],
      boat:['A $118,000 sport boat. Where do the dogs sit?','First class. Obviously.'],
      kennels:['The kennels have never been used.','The dogs prefer an open-concept lifestyle.'],
      ledger:['Kennel enrichment has the same vendor as your boat.','Water therapy. The paperwork is simply ahead of the dogs.'],
      food:['No food for two hundred dogs?','Intermittent fasting. The dogs are very disciplined.']
    },
    seniors:{
      'bingo-banner':['This banner is three years old.','A classic never goes out of date.'],
      'meal-trays':['These meal trays are covered in dust.','A dry rub. Chef’s specialty.'],
      medicare:['A hundred meals billed every day?','Consistency is our strongest ingredient.'],
      attendance:['Blanche, Dorothy and Rose signed in again?','The television is a valued member of our community.'],
      kitchen:['Cobwebs across the serving window. Explain the lunch rush.','We operate a very slow food movement.']
    },
    finale:{
      'master-ledger':['Your beneficiary code is on all three businesses.','Brand consistency. Ask any consultant.'],
      'money-monitor':['Every transfer ends in your account.','It is a screensaver. An extremely profitable screensaver.'],
      'secret-lair':['You billed a secret lair as office supplies?','A villain needs a productive work environment.']
    }
  };
  // Witnesses remember the neighborhood, including details the owner leaves out.
  const witnesses={
    signin:['Have you met Kid McChildface?', 'I got his mail once. It was a credit card offer addressed to “Current Occupant.”'],
    toys:['Did anyone ever use that slide?', 'I watched a squirrel try it. Slid right off the wrapper.'],
    'empty-photo':['Were the children out of frame?', 'I was out of frame. You can see my curlers in the window.'],
    receipts:['How did you spot that old ink?', 'My nephew’s purple party light. It also found every cat I’ve ever owned.'],
    note:['Recognize this handwriting?', 'Same pen she used to sign my petition to keep noisy children off this block.'],
    'stock-dogs':['Do you recognize this dog?', 'That’s the gentleman on my birthday card. His hat was different.'],
    boat:['Ever see Chad out on the water?', 'Check that vendor number against his gold donation book. Boats leave a paper wake.'],
    kennels:['Who lives in those kennels?', 'One spider. I visit on Thursdays.'],
    ledger:['Marina Vista. Ring a bell?', 'Look at his trophy wall. I’ve seen him take a little brass key out of that frame.'],
    food:['Where do they keep the kibble?', 'I left a bag on the steps. The mailman brought it back to me unopened.'],
    'bingo-banner':['When was the last game?', 'Three years ago I needed one number. They’ve been stalling ever since.'],
    'meal-trays':['Has anyone touched these trays?', 'I wrote my initials in the dust last August. See? They’ve got a little more dust on them.'],
    medicare:['Do they really serve a hundred lunches?', 'Put two days on the light table. Even the coffee stains have doubles.'],
    attendance:['Three diners signed exactly the same way.', 'That’s how they get you. The fourth one’s behind the camera.'],
    kitchen:['Does the kitchen ever open?', 'Once, briefly. A draft. I filed a report.']
  };
  const gadgetFinds={
    'gag-crayons':'The purple crayon is spotless. Someone drew the line at drawing.',
    'gag-juice':'No hidden ink. Just a sell-by date that predates the stapler.',
    'gag-sedan':'The leather glows. I’m keeping that to myself or she’ll tell us why.',
    signin:'One pen, fifty signatures. The receipts are where someone tried to hide the ink.',
    toys:'Factory seal intact. I could staple the plastic in place, but someone’s beaten me to it.',
    'empty-photo':'I checked the negatives. Negative for children.',
    note:'Plain ballpoint. I love a confession that doesn’t need batteries.',
    'gag-jar':'The biggest donor to this jar appears to be the man who sold them the jar.',
    'gag-squeak':'There’s a warranty sticker on the squeaker. Shall I void it?',
    'gag-award':'The plaque says “Marina Vista.” I’d check that name in the gold book.',
    boat:'We have the receipt. Now I need the gold donation book to follow the money.',
    'stock-dogs':'Look closely at the collar. That’s a copyright symbol.',
    kennels:'The only entry in the visitors’ book is a paw print. In ballpoint.',
    food:'The shelves balance perfectly. Nothing in, nothing out.',
    'gag-bingo':'No winning numbers. The Roster Reader has very strict rules about gambling.',
    'gag-piano':'The music roll is signed by a real person. That’s a first for this building.',
    'gag-candy':'One unbroken line of caramel. I’m afraid they’ve all fused.',
    medicare:'One hundred meals on paper. Let’s see who signed the clipboard by the door.',
    'bingo-banner':'The machine thinks B-12 is a signature. We need the attendance clipboard.',
    'meal-trays':'The dust has my fingerprint on it now. At least one person has been served.',
    kitchen:'The only name I can make out is Charlotte. She’s written it in her web.',
    'gag-fog':'Visibility is down to three invoices.',
    'gag-chair':'It swivels. The money trail should be on that big monitor.',
    'gag-portrait':'The eyes follow you. I’d prefer to follow the money.',
    'master-ledger':'The ledger gives us SW-001. The monitor will tell us who paid into it.',
    'secret-lair':'The printer charged for a rush job. Apparently the fog couldn’t wait.'
  };
  const comparisons={
    'signin/note':['Same handwriting on the cubby note and the sign-in sheet.', 'Kid McChildface has a remarkably adult signature.'],
    'receipts/gag-crayons':['Four hundred dollars per crayon?', 'That one’s burnt sienna. The one on the receipt was served with butter.'],
    'toys/empty-photo':['Nobody on the playground. Nobody in the classroom.', 'Perfect attendance, if you round down.'],
    'stock-dogs/kennels':['There. Now the kennel has a dog.', 'And the dog is housebroken. It’s printed on absorbent paper.'],
    'ledger/gag-award':['Same marina. Same number. Is that a key?', 'Look under the frame. Someone gave the yacht a dog tag.'],
    'boat/gag-squeak':['Do you suppose this floats?', 'It cost less than the boat. Let’s try that next year.'],
    'meal-trays/kitchen':['Do you see what’s missing from this lunch line?', 'Lunch. And the line.'],
    'attendance/gag-piano':['Care to play the theme song?', 'Only if you can get a signature from someone in the audience.'],
    'medicare/gag-candy':['One candy. A hundred portions.', 'Pass me the chisel.'],
    'secret-lair/gag-fog':['This fog is itemized by the puff.', 'Stop pressing that. We’re up to nine dollars.'],
    'master-ledger/gag-portrait':['All that money and he painted himself?', 'He billed himself for sitting still.']
  };
  function tool() {
    if(FirstCase.active() && FirstCase.armed)return {name:'Staple-O-Matic',id:'receipts'};
    const scene=WalkScene.sceneKey(),p=AdventureModel.puzzles[scene];
    return Adventure.armed && p ? {name:p.tool,id:p.id} : null;
  }
  function blocked(){return !WalkScene.enabled() || getActiveDialog() || CaseCinema.active || WalkScene.busy;}
  function clear(){
    topic=null;hover=null;FirstCase.disarm();Adventure.disarm();
    FirstCase.render();render();
  }
  function render(){
    const device=tool(), selected=Boolean(topic||device||FirstCase.choosingSubject);
    StoryDesk.syncIndicator();
    els.stage.classList.toggle('topic-selected',Boolean(topic));
    cancelButton.classList.toggle('hidden',!selected);
    els.inventoryTrack.querySelectorAll('[data-evidence-id]').forEach(slot=>{
      const on=slot.dataset.evidenceId===topic?.id;slot.classList.toggle('selected-topic',on);
      if(slot.hasAttribute('aria-pressed'))slot.setAttribute('aria-pressed',String(on));
    });
    const lead = getSceneLead();
    status.dataset.idleMessage = lead?.message || '';
    if (hover && !hover.isConnected) hover = null;
    lens.inspect(hover);
    if(WalkScene.moving || getActiveDialog())return;
    const target=hover?.getAttribute('aria-label')?.replace(/, (interview complete|observation logged)$/,'');
    if(FirstCase.choosingSubject)status.textContent=target && hover.classList.contains('hotspot') ? `Distract Ms. Shifty with ${target}` : "Pick something in the scene that Ms. Shifty loves to talk about.";
    else if(topic)status.textContent=target ? (hover.classList.contains('npc') ? `Ask ${target} about ${topic.name}` : `Compare ${topic.name} with ${target}`) : `${topic.name} · Ask a person or compare an object`;
    else if(device)status.textContent=target ? `Use ${device.name} on ${target}` : `${device.name} ready · click an object to use it`;
    else if (lens.detail) status.textContent = lens.detail;
    else if (lens.active && !target) status.textContent = 'Hover or use ← → to inspect · Enter to investigate';
    else if (lead && (!hover || hover.classList.contains('scene-lead'))) status.textContent = lead.message;
    else if(target)status.textContent=`${hover.classList.contains('npc')?'Talk to':'Investigate'} ${target}`;
    else status.textContent = status.dataset.idleMessage;
  }
  function selectEvidence(item){
    if(blocked())return;
    const next=topic?.id===item.id ? null : item;WalkScene.cancel();clear();topic=next;
    if(topic){state.firstCase.agent='nik';FirstCase.render();saveGame();}
    render();playSfx('select');
  }
  function useOnObject(id,name,hurry){
    const device=tool(), selected=topic;
    if(blocked())return true;
    if(!selected&&!device)return FirstCase.trySubject(id,hurry);
    if(device?.id===id)return false;
    WalkScene.approach(id,()=>{
      if(device){
        const text=gadgetFinds[id] || `${device.name} on ${name.toLowerCase()}? I admire the ambition. Let’s try the paperwork.`;
        showDialogue([{speaker:'David',text,avatar:ASSETS.david}]);
        return;
      }
      const pair=comparisons[selected.id+'/'+id] || comparisons[id+'/'+selected.id];
      const room=WalkScene.sceneKey(), story=Deductions.find(room,selected.id,id);
      const found=room==='finale' ? state.finaleFound : state.collected[room];
      const linked=story && found.has(id);
      const follow=linked ? () => showToast(state.deductions.has(story.id)
        ? 'Read this story on the evidence board · B'
        : 'These clues could make a story. Link them on the evidence board · B') : null;
      if(pair){
        clear();
        showDialogue([{speaker:'Nick',text:pair[0],avatar:ASSETS.nik},{speaker:'David',text:pair[1],avatar:ASSETS.david}],follow);
      }else if(story){
        clear();
        const line = !linked ? 'Let’s file that clue before we go to press.' :
          state.deductions.has(story.id) ? 'Check the Herald. We made the paper!' : story.lead;
        showDialogue([{speaker:'Nick',text:line,avatar:ASSETS.nik}],follow);
      }else if(selected.id===id){
        clear();
        showDialogue([{speaker:'Nick',text:selected.find,avatar:ASSETS.nik},{speaker:'David',text:selected.analysis,avatar:ASSETS.david}]);
      }else{
        showDialogue([{speaker:'Nick',text:`I can’t connect those two. Maybe someone here knows more about the ${selected.name.toLowerCase()}.`,avatar:ASSETS.nik}]);
      }
    },hurry);return true;
  }
  function ask(person,hurry){
    const device=tool();if(!topic&&!device)return false;if(blocked())return true;
    const selected=topic;
    WalkScene.approach(person.role,()=>{
      if(device){showDialogue([{speaker:'David',text:'The gadget is for documents. Nick has the people scanner. He calls it a conversation.',avatar:ASSETS.david}]);return;}
      const scene=WalkScene.sceneKey();
      const entry=person.role==='owner' ? replies[scene]?.[selected.id] : witnesses[selected.id];
      clear();
      if (window.Inquiry?.ask(scene, person.role, selected)) return;
      showDialogue([
        {speaker:'Nick',text:entry?.[0] || `What can you tell me about ${selected.name.toLowerCase()}?`,avatar:ASSETS.nik},
        {speaker:person.name,text:entry?.[1] || 'Keep that record. You may need it.',avatar:person.avatar}
      ]);
    },hurry);return true;
  }
  const effects={
    'gag-juice':['juice','STILL SEALED'], 'gag-sedan':['sedan','BEEP BEEP'],
    'gag-jar':['coins','JAR EXPENSES'], 'gag-award':['award','SELF AWARDED'],
    'gag-candy':['candy','ONE MEGA-CANDY'], 'gag-piano':['music','♪ ♫ ♪'],
    'gag-chair':['chair','EXECUTIVE SPIN'], 'gag-fog':['fog','DRAMATIC EXPENSE'], 'gag-portrait':['portrait','HUMBLE. CLEARLY.'],
    'gag-coffee':['steam','AUDIT FUEL'], 'gag-cabinet':['papers','PAPER TRAIL'], 'gag-window':['window','CITY OF OPPORTUNITY']
  };
  function gag(id){
    // The speaker and lifted cage have their own cues in the painted set,
    // including when hurrying or using reduced motion.
    if(id==='gag-squeak' || id==='gag-bingo' || (typeof Life!=='undefined' && Life.active)){ playSfx(id);return; }
    if(id==='gag-crayons'){FirstCase.gag(id);return;}
    const t=WalkScenes[WalkScene.sceneKey()]?.[id],effect=effects[id];if(!t||!effect)return;
    const el=document.createElement('div');el.className=`scene-gag gag-${effect[0]}`;el.setAttribute('aria-hidden','true');
    el.style.left=`${t[0]}%`;el.style.top=`${t[1]}%`;const label=document.createElement('strong');label.textContent=effect[1];el.appendChild(label);
    for(let i=0;i<5;i++){const part=document.createElement('i');part.style.setProperty('--i',i);el.appendChild(part);}
    world.appendChild(el);playSfx(id);setTimeout(()=>el.remove(),2200);
  }
  function speaker(name){
    world.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'));
    if(!name){WalkScene.speaker?.(null);return;}
    const scene=WalkScene.sceneKey(),source=scene==='finale'?FINALE:CASES.find(c=>c.id===scene);
    const target=name==='Nick'?'.actor-nik':name==='David'?'.actor-david':name===source?.owner.name?'.npc-owner':'.npc-witness';
    const actor=world.querySelector(target);
    actor?.classList.add('speaking');
    if(actor?.classList.contains('npc'))Portraits.react(actor,'talk');
    WalkScene.speaker?.(target);
  }
  for(const event of ['pointerover','focusin'])world.addEventListener(event,e=>{hover=e.target.closest('.hotspot,.npc');render();});
  for(const event of ['pointerout','focusout'])world.addEventListener(event,e=>{if(!e.relatedTarget?.closest?.('.hotspot,.npc')){hover=null;render();}});
  cancelButton.addEventListener('click',()=>{WalkScene.cancel();clear();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!blocked()){WalkScene.cancel();clear();}});
  return {render,clear,selectEvidence,useOnObject,ask,gag,speaker,reset(){lens.close();clear();speaker(null);world.querySelectorAll('.scene-gag').forEach(el=>el.remove());}};
})();
