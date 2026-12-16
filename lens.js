/* All coordinates are percentages of the 16:9 painting, shared with WalkScenes.
   Only use props already present in the room. Locked evidence stays private. */
const LensModel = (() => {
  const aspect = 16 / 9;
  const clamp = (x,min,max) => Math.max(min,Math.min(max,x));

  function frame(point, others, faces=[]) {
    const [x,y,,,w,h] = point;
    // Try the upper quadrants first. Keep the handle on the object, the rim
    // inside the playfield, and as many adjacent discoveries visible as possible.
    let best;
    // Sweep both upper quarters, then try below the target. This runs once
    // per selection, never per frame or on each pixel of pointer movement.
    for (let offset=0; offset<360; offset+=4) {
      const angle=offset<180 ? -offset : offset-180;
      const rad = angle * Math.PI / 180;
      const left = x + 14 * Math.cos(rad), top = y + aspect * 14 * Math.sin(rad);
      if (left<11 || left>89 || top<24 || top>69) continue;
      const covers=([a,b])=>Math.hypot(a-left,(b-top)/aspect)<10 ||
        (Math.abs(a-left)<10 && b>top && b-top<18);
      const covered=others.filter(covers).length + faces.filter(covers).length;
      if (!best || covered<best.covered) best={left,top,angle:angle+180,covered};
      if (!covered) break;
    }
    if (!best) best = {left:clamp(x<50 ? x+14 : x-14,11,89),top:clamp(y,24,69),angle:x<50?180:0};
    // A CSS background percentage positions the surplus, not the whole image.
    const scale=clamp(112 / Math.max(w,h/aspect),8,23);
    const position=(value,zoom)=>clamp((value*zoom-50)/(zoom-1),0,100);
    return {...best,scale,px:position(x,scale),py:position(y,scale/aspect)};
  }

  function cycle(ids,current,step) {
    const index=ids.indexOf(current);
    if (index<0) return step<0 ? ids.at(-1) : ids[0];
    return ids[(index+step+ids.length)%ids.length];
  }

  // Keep the fine print readable even when the original drawing is just
  // a few pixels across. Don't reveal a deduction before the lab does.
  const exhibits = {
    signin:['Sign-in','Kid McChildface','× 5'],
    note:['Memo','Before the audit','Reminder'],
    boat:['Marina Vista','Sport boat','$118,000'],
    ledger:['Ledger','Kennel fund','Review'],
    medicare:['Daily claim','Meals served','100'],
    attendance:['Guest log','Blanche D.','Signed'],
    'master-ledger':['Ledger','Beneficiary','SW-001'],
    'secret-lair':['Invoice','Fog service','Billed']
  };
  // Let a player spot the odd detail without spending a hint or triggering
  // the full exchange. A selected gadget or evidence topic takes priority.
  const observations = {
    hotline:'The receiver is rattling in its cradle.',
    board:'Three businesses. Someone’s been busy with the red string.',
    'gag-window':'Someone else is working late.',
    'gag-coffee':'That dark line is where the spoon used to be.',
    'gag-cabinet':'The overflow has its own overflow.',
    toys:'The slide still has its wrapping on.',
    'empty-photo':'All those chairs. Who was taking attendance?',
    'gag-juice':'The straws are still stuck to the boxes.',
    'gag-crayons':'Every crayon still has a point.',
    'gag-sedan':'Waxed twice. Parked once.',
    'stock-dogs':'That smile looks awfully familiar.',
    kennels:'Even the cobwebs are intact.',
    food:'Two hundred dogs would leave a few crumbs.',
    'gag-jar':'A lot of folded paper for a change jar.',
    'gag-squeak':'Not a single tooth mark.',
    'gag-award':'Look closely at who presented that award.',
    'bingo-banner':'Check the year on that banner.',
    'meal-trays':'The dust goes right up to the edges.',
    kitchen:'Something’s spun a web across the serving window.',
    'gag-bingo':'That hinge could use a little oil.',
    'gag-candy':'The whole bowl might come out in one piece.',
    'gag-piano':'Who’s been playing to an empty hall?',
    'money-monitor':'Three transfers. Where do the lines meet?',
    'gag-chair':'The floor has a perfect circle worn into it.',
    'gag-fog':'The fog has a power cord.',
    'gag-portrait':'Someone gave the artist very specific instructions.'
  };
  function detail(id,room,recorded,key=false) {
    if (id==='receipts') {
      const item=room.restored || room.ink?.includes('item') ? 'Lobster × 12' : 'Crayons & snacks';
      return ['No. 0048',item,'$4,800.00'];
    }
    if (id==='gag-award' && key) return ['Marina Vista','Slip 12','MV-204'];
    if (recorded) {
      if (id==='ledger') return ['MV-204','Kennel fund','$118,000'];
      if (id==='attendance') return ['Guest log','Fresh signatures','3'];
      if (id==='note') return ['Reminder','Invent more children','Audit'];
    }
    return exhibits[id];
  }
  return {frame,cycle,detail,observations};
})();

function createFieldLens(world,blocked,refresh) {
  const toggle=document.getElementById('revealObjects');
  const lens=document.getElementById('fieldLens');
  const glass=lens.querySelector('.lens-glass');
  const label=lens.querySelector('.lens-label');
  const paper=lens.querySelector('.lens-paper');
  let current=null,active=false;
  const props=()=>Array.from(world.querySelectorAll('.hotspot[data-item-id]'));

  function inspect(target) {
    if (!active || !target?.dataset.itemId || blocked()) {
      current?.classList.remove('under-glass');
      current=null;
      lens.hidden=true;
      return;
    }
    label.textContent=target.querySelector('span').textContent;
    if (current===target) return;
    current?.classList.remove('under-glass');
    current=target;
    current.classList.add('under-glass');
    const lines=LensModel.detail(target.dataset.itemId,state.firstCase,
      target.classList.contains('found'),target.classList.contains('marina-key'));
    paper.hidden=!lines;
    if (lines) lines.forEach((line,i)=>{paper.children[i].textContent=line;});
    const scene=WalkScenes[WalkScene.sceneKey()];
    const point=scene[target.dataset.itemId];
    const faces=Array.from(world.querySelectorAll('.scene-actor,.npc'),person=>[
      parseFloat(person.style.left),parseFloat(person.style.top)-22
    ]);
    const layout=LensModel.frame(point,props().map(p=>scene[p.dataset.itemId]),faces);
    lens.style.left=layout.left+'%';
    lens.style.top=layout.top+'%';
    lens.style.setProperty('--handle',layout.angle+'deg');
    glass.style.backgroundSize=layout.scale*100+'% auto';
    glass.style.backgroundPosition=layout.px+'% '+layout.py+'%';
    lens.hidden=false;
  }
  function set(on) {
    active=on;
    world.classList.toggle('show-objects',on);
    toggle.setAttribute('aria-pressed',String(on));
    toggle.dataset.tip=on?'Put away lens · H':'Magnify objects · H';
    if (!active) inspect(null);
  }
  function close() {
    if (active) set(false);
  }
  toggle.addEventListener('click',()=>{
    if (blocked()) return;
    set(!active);
    refresh();
  });
  world.addEventListener('click',close,true);
  document.addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || blocked()) return;
    if (e.key.toLowerCase()==='h') {
      if (state.detective) return;
      if (!e.repeat) toggle.click();
      return;
    }
    if (!active) return;
    if (e.key==='Escape' || e.key==='Tab') {
      // Closing a lens over a selected gadget should leave that gadget armed.
      if (e.key==='Escape') e.stopImmediatePropagation();
      close();refresh();
      return;
    }
    // Hovering a prop leaves keyboard focus on the last toolbar button
    // (or on the body in WebKit). Enter should investigate the visible prop.
    if (e.key==='Enter' && current && current!==document.activeElement) {
      e.preventDefault();
      current.click();
      return;
    }
    if (e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
    const scene=WalkScenes[WalkScene.sceneKey()];
    const targets=props().sort((a,b)=>scene[a.dataset.itemId][0]-scene[b.dataset.itemId][0]);
    const next=LensModel.cycle(targets,current || document.activeElement,e.key==='ArrowRight'?1:-1);
    if (!next) return;
    e.preventDefault();
    next.focus({preventScroll:true});
    inspect(next);
  },true);
  return {inspect,close,get active(){return active},
    get detail(){
      if (!current) return '';
      if (!paper.hidden) return Array.from(paper.children,n=>n.textContent).join(' · ')+' · Click or press Enter to investigate';
      if (current.classList.contains('found')) return 'Filed · Press B to review it on the evidence board.';
      if (current.classList.contains('observed')) return 'Observation logged · Select to replay.';
      return LensModel.observations[current.dataset.itemId];
    }};
}
if (typeof module!=='undefined') module.exports=LensModel;
