/* The fallout of a field observation belongs to the same cancellable trip as
   the hand that sets it off. Use the room artboard for prop flight, then the
   actors' local cels to land it. None of these drawings are hit targets. */
const Life = (() => {
  const world = document.getElementById('sceneWorld');
  const clamp = x => Math.max(0,Math.min(1,x));
  const ease = x => (x=clamp(x))*x*(3-2*x);
  const arc = x => 4*clamp(x)*(1-clamp(x));
  const mix = (a,b,t) => a+(b-a)*t;
  const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
  const ink = '#2c1721';
  const linesAgain = {
    coffee:['Did it just blink?','You made eye contact. Now you have to feed it.'],
    cabinet:['I found your missing report.','Where?','It found you.'],
    window:['That pigeon has our address.','And our lunch.'],
    juice:['I think the juice is trying to get out.','Let it. It’s old enough to vote.'],
    sedan:['Two honks for yes. Is this your car?','I think we just interviewed a sedan.'],
    crayons:['Blue has an alibi.','He was in the box with the other eleven.'],
    jar:['We put a penny in.','And out comes a bill for processing it.'],
    squeak:['The sign barked again.','Good sign. Stay.'],
    award:['Can I give myself a trophy?','You came second. To yourself.'],
    bingo:['A perfect circle in the dust.','Finally, somebody scored a zero.'],
    candy:['How do you unwrap it?','With a chisel.'],
    piano:['It knows another song!','Same song. Different key.'],
    chair:['Does the chair come with the job?','The job comes with the chair.'],
    fog:['I can’t see my hand.','It’s on the button.'],
    portrait:['His eyes are following me.','Try walking somewhere cheaper.']
  };
  function lines(id,fallback,first){
    const script=linesAgain[id.slice(4)];
    return first || !script ? fallback : script.map((text,i)=>({
      speaker:i%2?'David':'Nick', avatar:i%2?ASSETS.david:ASSETS.nik, text
    }));
  }
  const paper = `<path fill="#fff3cd" d="M-18 -24L17 -24Q12 -1 22 19L-14 23Q-23 4 -18 -24Z"/>
    <path d="M-12 -16H10M-13 -10H3M-11 10H13M-10 15H5" stroke="#9c8474" stroke-width="1.7"/>
    <g transform="rotate(-12)"><rect x="-12" y="-6" width="26" height="12" rx="2" fill="#fff1d5" stroke="#cf392d"/>
    <path d="M-5 -3H-10V3M-6 0H-9M-2 -3V3M2 -3V3H5M12 -3H8V3H12M8 0H11" fill="none" stroke="#cf392d" stroke-width="1.6"/></g>`;
  const coin=`<ellipse rx="14" ry="15" fill="#ac591e"/><ellipse cx="-2" cy="-2" rx="13" ry="14" fill="#ffc62e"/>
    <path d="M-6 -8Q-2 -12 4 -8M3 -6Q-7 -9 -7 -4Q-7 -2 -2 -1Q6 1 2 5L-7 5M-2 -9V8" stroke="#955116" fill="none"/>
    <path d="M-12 -3Q-12 -9 -7 -11" stroke="#fff6a9" fill="none"/>`;
  const wing=`<path d="M-7 2Q-25 -10 -35 -4Q-38 1 -28 4Q-28 10 -20 10Q-19 16 -5 11Z" fill="#d4def2"/>
    <path d="M-18 3L-26 0M-13 8L-20 6" fill="none" stroke="#586386"/>`;
  const colors=['#f75d4b','#6acada','#ffcf36','#b180ec'];
  function drawing(kind,i,again) {
    const shade=colors[i%4];
    switch(kind) {
    case 'cabinet':return paper;
    case 'jar':return i===0 && again?paper:coin;
    case 'chair':case 'portrait':return coin;
    case 'crayons':return `<path fill="${shade}" d="M-7 23V-11L-2 -23H2L7 -11V23Z"/>
      <path d="M-7 -10H7M-7 16H7M-7 20H7M-7 -6H7"/><ellipse rx="3" ry="7" cy="5" fill="${ink}"/><path stroke="#fff" opacity=".62" d="M-3 -3V10"/>`;
    case 'squeak':return `<path d="M-13 6C-23 22 -35 8 -26 0C-37 -9 -24 -22 -13 -6H13C24 -22 37 -9 26 0C35 8 23 22 13 6Z" fill="#eb352e"/>
      <path d="M-24 -5 Q-25 -12 -19 -8M-12 -3 H12" stroke="#ffb587" fill="none"/>`;
    case 'bingo':return `<circle r="19" fill="${shade}"/><circle r="13" fill="#fff3cf"/>
      <text y="6" font-family="sans-serif" font-weight="1000" font-size="17" fill="${ink}" stroke="none" text-anchor="middle">${again ? [0,4,0,4][i%4]:[4,1,2,9][i%4]}</text>
      <path d="M-14 -7Q-12 -12 -6 -14" fill="none" stroke="white"/>`;
    case 'piano':return `<path fill="${shade}" d="M-12 -19L16 -24V11C17 23 -3 22 1 12Q4 7 11 8V-12L-7 -9V15C-8 26 -25 26 -23 16Q-20 11 -12 11Z"/>`;
    case 'candy':return `<path fill="${shade}" d="M0 -1L-28 -13L-24 -5L-30 1L-25 6L-28 14L2 4L29 13L26 6L29 0L25 -4L29 -12Z"/>
      <circle r="16" fill="#fff6d9"/><path d="M0 0Q9 3 9 -3Q10 -12 1 -16M0 0Q-5 9 6 12M0 0Q-9 -4 -12 9" fill="none" stroke="${shade}" stroke-width="5"/>`;
    case 'award':return `<path d="M-15 -13Q-31 -21 -23 -5Q-21 0 -9 -1M15 -13Q31 -21 23 -5Q21 0 9 -1" fill="none" stroke="#be7719" stroke-width="5"/>
      <path d="M-17 -19H17Q16 -1 4 4L3 13L14 16H-14L-3 13L-4 4Q-16 -1 -17 -19Z" fill="#ffce3a"/><path d="M-11 -14Q-9 -4 -4 -2" fill="none" stroke="#fff99e" stroke-width="4"/><path fill="#85411e" d="M-14 16H14V23H-14Z"/>`;
    case 'window':return `<path d="M-13 -3L-28 11L-6 11" fill="#5c6989"/><path d="M-18 2Q-13 -6 0 -6L1 -12C2 -23 19 -23 19 -10L17 1Q15 16 -4 13Q-19 11 -18 2" fill="#a9bad6"/>
      <path d="M0 -8Q11 -4 17 -8L16 -1Q9 2 0 -1Z" fill="#499192" stroke="none"/><circle cx="12" cy="-13" r="4" fill="#fff"/><path d="M19 -12L27 -8L18 -7Z" fill="#ffbb32"/>
      <g class="flap">${wing}</g><path d="M0 14L-2 17L3 17M9 13L9 17H14" stroke="#e78740" fill="none"/>`;
    case 'sedan':return `<path d="M-22 -6L-11 -7L4 -18L13 -22L19 -22V23L4 18L-11 7L-22 6Z" fill="#ffcf3f"/>
      <ellipse cx="18" rx="6" ry="22" fill="#99452a"/><circle cx="-19" r="9" fill="#f14737"/><path d="M-9 -3L11 -12" stroke="#fff4b0"/>`;
    case 'juice':return `<path d="M-5 -15L-9 -28L-1 -31" stroke="white" stroke-width="4" fill="none"/><path d="M-15 -17H11L16 -12V17L11 21H-15Z" fill="#ffa926"/>
      <path d="M10 -16V20M10 -12L16 -12" stroke="#a24b19"/><circle cx="-3" cy="5" r="8" fill="#fa6035"/><path d="M-4 -3Q3 -11 6 -5Z" fill="#9ec64d"/>`;
    default:return `<path fill="${kind==='fog'?'#d7b5fb':'#f7dfb7'}" stroke="${kind==='fog'?'#9260c1':'#975c36'}" d="M-14 11C-32 11 -30 -11 -17 -11C-12 -24 1 -19 5 -14C19 -19 25 -10 21 -3C32 9 19 19 10 13Q2 20 -5 12Z"/>
      <path d="M-16 -6Q-12 -15 -5 -11" stroke="white" fill="none"/>`;
    }
  }
  const counts={cabinet:9,crayons:6,jar:7,bingo:5,piano:6,portrait:5,chair:6,candy:4,fog:10,coffee:7};
  let scene;
  function cancel(){
    stopDelivery();
    post?.card?.remove();
    if(!scene)return;
    scene.layer.remove();
    for(const actor of [scene.partner,scene.lead]) actor.el.classList.remove('performing');
    scene=null;
  }
  function start(id,lead,partner){
    const room=WalkScene.sceneKey();
    const target=WalkScenes[room]?.[id];
    const kind=id?.slice(4);
    if(!target || !linesAgain[kind] || reducedMotion.matches || world.querySelector('.marina-key[data-item-id="'+id+'"]')) return;
    cancel();
    const again=state.observations[room]?.has(id);
    const layer=document.createElement('div');
    layer.className='prop-flight';
    layer.setAttribute('aria-hidden','true');
    const count=counts[kind]??1;
    layer.innerHTML=`<svg viewBox="0 0 1060 596" preserveAspectRatio="none" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
      ${repeat(count,i=>`<g>${drawing(kind,i,again)}</g>`)}
      <g fill="#ffdc4a">${repeat(9,i=>`<path transform="rotate(${i*40})" d="M-3 -30L-9 -45L-2 -42L1 -63L8 -39L4 -40L4 -29Z"/>`)}</g></svg>`;
    world.appendChild(layer);
    const elements=Array.from(layer.firstChild.children), spark=elements.pop();
    scene={kind,layer,elements,spark,again,partner,lead,x:target[0]*10.6,y:target[1]*5.96};
    frame(0);
    witnesses('jump',lead.x);
  }
  function witnesses(kind,x){
    for(const npc of world.querySelectorAll('.npc')) {
      const nx=parseFloat(npc.style.left);
      const facing=Number(getComputedStyle(npc).getPropertyValue('--look'))||1;
      Portraits.react(npc,kind,Math.sign(x-nx)*facing);
    }
  }
  world.addEventListener('pointerover',event=>{
    const npc=event.target.closest('.npc');
    if(npc&&!WalkScene.moving&&!getActiveDialog())Portraits.react(npc,'watch');
  });
  const point=(a,dx,dy)=>[a.x*10.6+dx*a.facing*WalkModel.depth(a.y),a.y*5.96-dy*WalkModel.depth(a.y)];
  function frame(t) {
    if(!scene)return;
    const {kind,lead,partner,again,spark,x,y,elements}=scene;
    const recipient=again?lead:partner;
    const [ex,ey]=point(recipient,1,199);
    const u=clamp(t/.54), hit=clamp((t-.54)/.46);
    const kick=arc(hit*3.17);
    const cloud=kind==='fog'||kind==='coffee';
    if(t>.18) StageArt.perform(lead,again?kick:arc((t-.18)*1.64),u,again&&hit>0&&hit<.235,!again,hit,kind);
    StageArt.perform(partner,again?arc((t-.29)*1.55):kick,u,!again&&hit>0&&hit<.235,again,hit,kind);
    const fx=mix(x,ex,u),fy=mix(y,ey,u)-Math.min(110,Math.min(y,ey)*.6)*arc(u);
    spark.setAttribute('transform',`translate(${ex} ${ey}) scale(${arc(hit*3.3)*1.34}) rotate(${hit*68})`);
    elements.forEach((el,i)=>{
      let a=fx,b=fy,scale=.6+.7*ease(u*3),rotation=u*360;
      if(i>0){
        const p=clamp((t-i*.026)/.75);
        a=mix(x,ex,p)+(i%2?1:-1)*p*(i*27+43);
        b=mix(y,ey+235,p)-arc(p)*(i*12+104);
        scale=(cloud?2.2:.93)*ease(p*6)*(1-ease((p-.7)/.3));
        rotation=p*(i%2?320:-470)+i*34;
      }else{
        const fly=kind==='window';
        if(fly)rotation=arc(u)*-14;
        if(cloud)scale*=1+u;
        a+=(ex<x?-1:1)*(fly?130:57)*hit;
        b+=14*kick+(fly?-180:133)*hit*hit-(fly?0:80)*arc(hit);
        rotation+=hit*(fly?-34:155);
        scale*=kind==='cabinet'?1-ease((hit-.14)/.16):1-ease((hit-.61)/.24);
      }
      el.setAttribute('transform',`translate(${a} ${b}) rotate(${rotation}) scale(${scale})`);
    });
  }
  // Re-ink only fabric on the two local transparent sheets. This preserves
  // the exact hand, neckline and shoe mattes throughout a turn. No decoding
  // or pixel reads on a first play, and never read back the painted room.
  const uniforms=new Map();
  const pins={
    nik:[[238,211],[227,209],[226,210],[226,208],[232,205],[239,201],[235,198],[251,235]],
    david:[[213,207],[214,201],[212,205],[210,207],[207,205],[202,206],[208,207],[208,200]]
  };
  function tailoring(id) {
    if (uniforms.has(id)) return uniforms.get(id).ready;
    const entry={};
    uniforms.set(id,entry);
    const nick=id==='nik';
    const image=new Image();
    image.src=nick?'assets/nik-walk-sheet.png':'assets/david-walk-sheet.png';
    entry.ready=image.decode().then(()=>{
      const canvas=document.createElement('canvas');
      const w=canvas.width=image.naturalWidth,h=canvas.height=image.naturalHeight;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(image,0,0);
      const pixels=ctx.getImageData(0,0,w,h), a=pixels.data;
      for(let y=0;y<h;y++) {
        const row=y%(h/2)*888/h;
        if(row<115||row>305) continue;
        for(let x=0;x<w;x++) {
          const k=4*(y*w+x);
          if(!a[k+3]) continue;
          // Grey highlights in Nick’s teeth fall in the same colour range
          // as the hoodie. Restrict the dye to the fabric below the jaw.
          const local=x%(w/4)*1776/w;
          if(nick && row<158 && local>187 && local<315)continue;
          const r=a[k],g=a[k+1],b=a[k+2];
          if(nick && row<286 && b>=r-10 && b<=r+38 && g>62 && Math.abs(b-g)<26){
            // A petrol blue windbreaker. Preserve the original fabric shading.
            a[k]=.17*g;a[k+1]=.71*g;a[k+2]=.81*g;
          }else if(!nick && row>=142 && r>b*1.85 && g<r*.53 && b>g*.48 && local<290){
            a[k]=r*1.25;a[k+1]=r*.82;a[k+2]=b*.53;
          }
        }
      }
      ctx.putImageData(pixels,0,0);
      const star=new Path2D('M0 -10L3 -4L10 -3L5 2L6 9L0 6L-6 9L-5 2L-10 -3L-3 -4Z');
      pins[id].forEach(([x,y],i)=>{
        const unit=w/1776;
        ctx.setTransform(unit,0,0,unit,w*(i%4)/4,h*Math.floor(i/4)/2);
        ctx.translate(x,y);ctx.rotate(i===5?.24:-.08);
        const shield=new Path2D('M-13 -9L0 -15L13 -9Q15 10 0 16Q-15 10 -13 -9Z');
        ctx.fillStyle=nick?'#e0a236':'#4b7395';
        ctx.strokeStyle='#1a1921';ctx.lineWidth=3.6;ctx.fill(shield);ctx.stroke(shield);
        ctx.fillStyle=nick?'#fff388':'#f7f2d7';ctx.lineWidth=1;ctx.fill(star);ctx.stroke(star);
        ctx.beginPath();ctx.moveTo(-9,-7);ctx.lineTo(0,-11);ctx.strokeStyle='#fff4bd';ctx.lineWidth=2;ctx.stroke();
      });
      return new Promise((resolve,reject)=>canvas.toBlob(blob=>{
        if(!blob){reject(new Error('Unable to make costume'));return;}
        const url=URL.createObjectURL(blob);
        const alternate=new Image();
        alternate.src=url;
        alternate.decode().then(()=>{
          entry.sheet=alternate;
          resolve(alternate);
        },reject);
      }));
    }).catch(()=>{uniforms.delete(id);});
    return entry.ready;
  }
  // Prepare both atlases while the player is looking at their souvenir.
  // Publish one outfit set in one task, including the canvas rigs. A slow
  // decoder can never leave one detective wearing the previous costume.
  let prepared=null, dressed=null;
  function prepareOutfits(){
    if(prepared)return prepared;
    prepared=Promise.all(['nik','david'].map(tailoring)).then(([nik,david])=>{
      if(!nik||!david){prepared=null;return;}
      dressed={nik,david};
      for(const [id,image] of Object.entries(dressed)){
        document.body.style.setProperty('--uniform-'+id,'url("'+image.src+'")');
      }
    });
    return prepared;
  }
  function wardrobe(){
    if(document.body.classList.contains('undercover'))return prepareOutfits();
  }
  function alternate(id){
    return document.body.classList.contains('undercover') ? dressed?.[id] : null;
  }
  // Five optional short deliveries. The bird has its own hit area, separate
  // from evidence and the lens cycle. Searching never advances a case.
  const perches={
    hq:[8.2,36.2,1,'He’s carrying a letter for us.','That’s his application. He wants the window office.'],
    daycare:[21.2,17.8,1,'His first delivery. A permission slip!','Signed by his mother. And witnessed by a statue.'],
    charity:[79,21.3,-1,'He’s brought us a stick.','He’s applying for the dog job.'],
    seniors:[6.3,31.6,1,'He ordered the early bird special.','He’s been here since Tuesday.'],
    finale:[79.8,25.6,-1,'He made it past security.','Of course. He’s on the payroll.']
  };
  const pigeon=`<g stroke="#20192e" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
    <path stroke-width="4.6" d="M-5 -12L-8 -2H-2M6 -11L5 -2H12"/>
    <path stroke-width="2.4" stroke="#ffad37" d="M-5 -12L-8 -2H-2M6 -11L5 -2H12"/>
    <g class="courier-bob">
      <path d="M-12 -25L-34 -14Q-36 -11 -26 -11L-31 -7Q-32 -4 -10 -8Z" fill="#304978"/>
      <path d="M-24 -21Q-19 -29 -4 -28L0 -36C2 -53 24 -50 24 -35L22 -23C21 -1 -13 0 -24 -21Z" fill="#4561a2"/>
      <path d="M8 -28Q14 -33 21 -29Q24 -6 1 -8Q-10 -9 -15 -16C-3 -19 4 -23 8 -28Z" fill="#ffeaca" stroke="none"/>
      <path d="M-7 -28L0 -33Q12 -28 22 -31L22 -24Q16 -19 5 -23L-7 -24Z" fill="#f04b2f"/>
      <path d="M0 -29L14 -25" stroke="#ffb147" stroke-width="1.5"/>
      <g class="scarf-tip">
        <path d="M-2 -27C-9 -43 -23 -30 -34 -41L-31 -33L-36 -30Q-29 -26 -21 -30Q-11 -34 -5 -24Z" fill="#f94b2b"/>
        <path d="M-22 -32Q-15 -36 -10 -33" fill="none" stroke="#ffaf5d" stroke-width="1.4"/>
      </g>
      <g class="courier-wing">
        <path d="M4 -18Q9 -32 -14 -27L-25 -22Q-24 -15 -15 -14Q2 -9 4 -18Z" fill="#87bfd8"/>
        <path d="M-20 -19L-12 -23M-15 -16L-7 -20" stroke="#385383" stroke-width="2.5"/>
        <path d="M-7 -25L-2 -25" stroke="#e2f8fd" stroke-width="1.4"/>
      </g>
      <path d="M20 -36L32 -31L21 -29Z" fill="#ffad2b"/>
      <circle cx="15" cy="-37" r="6.7" fill="#fff9e2"/><circle cx="17" cy="-36" r="3.7" fill="#191321" stroke="none"/>
      <circle cx="18.2" cy="-38" r="1.4" fill="white" stroke="none"/>
      <path d="M0 -41L-4 -48Q4 -55 19 -52L23 -46L31 -44Q29 -40 14 -43Z" fill="#254677"/>
      <path d="M-1 -46Q9 -50 22 -47" stroke="#5a9bc8" fill="none" stroke-width="1.4"/>
      <path d="M0 -42L21 -45" stroke="#ffcb54" stroke-width="2.3"/>
      <path d="M5 -48L9 -50L14 -48L13 -44L10 -42L6 -44Z" fill="#ffc748" stroke-width="1.2"/>
    </g></g>`;
  const letter=`<g stroke="#3a1820" stroke-width="1.7" stroke-linejoin="round">
    <rect x="-13" width="26" height="18" rx="1" fill="#fff9d4"/>
    <path d="M-12 17L-2 10M12 17L1 9" fill="none" stroke="#ac733c" stroke-width="1"/>
    <path d="M-13 0L0 10L13 0" fill="#ffed9b"/>
    <circle cy="10" r="3.5" fill="#d8382d"/><circle cx="-1" cy="9" r="1" fill="#ffbf75" stroke="none"/></g>`;
  const feather=`<path d="M-6 8Q-10 -9 8 -12L7 -2L2 -1H6Q5 6 -6 8L-8 12L-6 8L3 -6Z" fill="#80cdd9" stroke="#30212e" stroke-width="1.5"/>`;
  let post,delivery,nap=0;
  function postLabel(){
    const {key,button}=post, collected=!!state.life?.[key];
    button.classList.toggle('delivered',collected);
    const count=Object.keys(perches).filter(place=>state.life?.[place]).length;
    button.setAttribute('aria-label','Pigeon Post, '+(collected?'delivery received, ':'')+count+' of 5 feathers');
    button.dataset.tip='Pigeon Post · '+count+'/5';
  }
  function mount(key,actors,face){
    if(!perches[key])return;
    if(post?.key===key&&post.first===actors.nik.el){postLabel();return;}
    clearTimeout(nap);post?.button.remove();post?.card?.remove();
    const [x,y,dir]=perches[key];
    const button=document.createElement('button');
    button.type='button';button.className='courier';
    button.style.cssText='left:'+x+'%;top:'+y+'%;--dir:'+dir;
    button.innerHTML=`<svg aria-hidden="true" viewBox="-38 -54 76 54">
      <g transform="scale(${dir} 1)">${pigeon}
      <g transform="translate(25 -32) rotate(14)" class="post-letter">${letter}</g></g></svg>`;
    world.appendChild(button);
    post={key,actors,first:actors.nik.el,face,button};
    postLabel();
    button.addEventListener('click',deliver);
    if(document.body.classList.contains('undercover'))wardrobe();
    // Give the bird a reason to move while the player considers the room.
    function consider(){
      if(!button.isConnected || post?.button!==button || !WalkScene.enabled())return;
      if(!blocked()&&!WalkScene.moving&&!delivery&&!reducedMotion.matches){
        const person=world.querySelector(key==='finale'?'.npc-owner':'.npc-witness');
        if(person)Portraits.react(person,'watch',Math.sign(x-parseFloat(person.style.left))||1);
        button.animate([{translate:'0 0'},{translate:'0 -34%',offset:.2},{translate:'0 0',offset:.46},{translate:'0 -12%',offset:.62},{translate:'0 0',offset:.79},{translate:'0 0'}],{duration:780});
      }
      nap=setTimeout(consider,12600);
    }
    nap=setTimeout(consider,5200);
  }
  function blocked(){
    return document.hidden || !WalkScene.enabled() || WalkScene.busy || CaseCinema.active || !!getActiveDialog()
      || !document.getElementById('caseTransition').classList.contains('hidden');
  }
  function stopDelivery(){
    if(!delivery)return;
    cancelAnimationFrame(delivery.frame);
    delivery.layer.remove();
    post.button.classList.remove('flying');
    for(const a of Object.values(post.actors))a.el.classList.remove('articulated');
    delivery=null;
  }
  function punchCard(){
    const {key}=post;
    const total=Object.keys(perches).filter(place=>state.life[place]).length;
    const card=document.createElement('div');
    card.className='pigeon-post';
    const name=total===5?'Pigeon Post · Honorary postmaster':'Pigeon Post · '+total+'/5 feathers';
    card.setAttribute('role','status');
    card.innerHTML=`<strong>${name}</strong><div>${Object.keys(perches).map(place=>
      `<svg aria-hidden="true" class="${place===key?'new-feather':''}" viewBox="-15 -15 30 30"><circle r="14" fill="#f1d397" stroke="#845339" stroke-dasharray="3 3"/>${state.life[place]?feather:''}</svg>`).join('')}</div>`;
    post.card?.remove();post.card=card;world.appendChild(card);
    playSfx('stamp');
    setTimeout(()=>card.remove(),3300);
  }
  function deliver(){
    if(delivery||blocked()||post.key!==WalkScene.sceneKey())return;
    WalkScene.cancel();FieldKit.clear();world.classList.remove('taking-calls');
    const {key,actors,button,face}=post;
    const [x,y,,,answer]=perches[key];
    const again=state.life?.[key]===true;
    const lead=actors[state.firstCase.agent];
    const listener=lead===actors.nik?actors.david:actors.nik;
    const recipient=again?listener:lead;
    const watcher=again?lead:listener;
    const [ox,oy]=[x*10.6,y*5.96];
    function finish(){
      stopDelivery();
      if(key!==WalkScene.sceneKey()||blocked())return;
      state.life[key]=true;postLabel();saveGame();
      if(again){punchCard();return;}
      const complete=Object.keys(perches).every(place=>state.life[place]);
      showDialogue([
        {speaker:'Nick',avatar:ASSETS.nik,text:perches[key][3]},
        {speaker:'David',avatar:ASSETS.david,text:answer},
        ...(complete?[{speaker:'Nick',avatar:ASSETS.nik,text:'Five feathers! We’ve been promoted to honorary postmaster.'},
          {speaker:'David',avatar:ASSETS.david,text:'He wants us to work Saturdays.'}]:[])
      ],punchCard);
    }
    playSfx('page');
    if(reducedMotion.matches){finish();return;}
    face(recipient,x);face(watcher,recipient.x);
    const layer=document.createElement('div');layer.className='prop-flight courier-flight';
    layer.setAttribute('aria-hidden','true');
    layer.innerHTML=`<svg viewBox="0 0 1060 596" preserveAspectRatio="none"><g>${pigeon}</g><g>${letter}</g><g>${feather}</g></svg>`;
    const [bird,note,plume]=layer.firstChild.children;
    world.appendChild(layer);button.classList.add('flying');
    const start=performance.now();
    delivery={layer};
    const dir=recipient.x>x?1:-1;
    let landing=false;
    function run(now){
      if(!delivery)return;
      if(blocked()||key!==WalkScene.sceneKey()){stopDelivery();return;}
      const t=(now-start)/2230;
      if(t>=1||reducedMotion.matches){finish();return;}
      const [hx,hy]=point(recipient,0,197);
      const out=ease(t/.42),back=ease((t-.67)/.33),u=out-back;
      const dip=arc((t-.42)*8),lift=arc((t-.19)*1.5);
      const a=mix(ox,hx,u)+back*(1-back)*145*dir;
      const b=mix(oy,hy,u)-arc(u)*Math.min(90,oy*.6)+11*dip;
      const size=mix(key==='daycare'?1.45:.84,1.3,u);
      const facing=t<.64?dir:t<.94?-dir:perches[key][2];
      bird.setAttribute('transform',`translate(${a} ${b}) scale(${facing*size} ${size*(1-.18*dip)}) rotate(${-9*arc(u)})`);
      layer.classList.toggle('perched',t>=.42&&t<=.67);
      const release=ease((t-.49)/.25),[px,py]=point(recipient,66,120);
      note.setAttribute('transform',`translate(${mix(a+25*size*facing,px,release)} ${mix(b-32*size,py,release)}) rotate(${release*361}) scale(${size*(1+release)*(1-ease((t-.78)/.12))})`);
      const float=clamp((t-.57)/.42);
      plume.setAttribute('transform',`translate(${hx+42*Math.sin(8*float)} ${hy-20+190*float}) rotate(${-30+65*Math.sin(float*7)}) scale(${2*arc(float)})`);
      if(!landing&&t>=.42){landing=true;witnesses('watch',recipient.x);playSfx('gag-window');}
      if(!recipient.pivot){
        const catchIt=ease((t-.36)/.3)-ease((t-.82)/.17);
        StageArt.poseActor(recipient,{shift:4*lift,dip:22*dip,lean:-.04*lift},
          {tip:-.25*lift+.27*dip,near:[.38+.32*lift,.06-.38*lift],far:[-.39-.51*catchIt,-.18-1.68*catchIt],
            dy:-1+2*catchIt,dx:1,surprise:lift,blink:dip>.57});
      }
      if(!watcher.pivot) {
        const laugh=arc((t-.43)*2);
        StageArt.poseActor(watcher,{shift:9*laugh,dip:5*Math.sin(t*38)*laugh,lean:.12*laugh},
          {tip:-.11*lift+.16*Math.sin(t*32)*laugh,near:[.38,-1.89*laugh],far:[-.39-.58*laugh,-.18-1.64*laugh],dy:-lift,dx:1,blink:laugh>.65});
      }
      delivery.frame=requestAnimationFrame(run);
    }
    delivery.frame=requestAnimationFrame(run);
  }
  return {mount,lines,start,frame,cancel,witnesses,prepareOutfits,wardrobe,alternate,get active(){return !!scene;}};
})();
if(typeof window!=='undefined') window.Life=Life;
