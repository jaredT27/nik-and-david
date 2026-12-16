/* Keep the original photographs in the files and board. The larger dialogue
   shots use the transparent artwork, cut at the neck and elbow. */
const Portraits = (() => {
  function set(el, src) {
    const rest={ 'assets/businessOwner1.jpg':0, 'assets/npc_old_man_henderson.jpg':1, 'assets/fraudowner.jpg':2, 'assets/npc_conspiracy_carl.jpg':3, 'assets/npc_timmy_trainee.jpg':5 };
    const daycare={ 'assets/daycareowner.jpg':0, 'assets/npc_mrs_busybody.jpg':1 };
    el.style.backgroundColor='#183442'; el.style.backgroundRepeat='no-repeat';
    if (src in rest) {
      const i=rest[src];el.style.backgroundImage='url("assets/rest-npcs.png")';el.style.backgroundSize='600% 400%';el.style.backgroundPosition=`${10+(i%3)*40}% ${i<3?0:66.667}%`;
    } else if(src in daycare) {
      el.style.backgroundImage='url("assets/daycare-npcs.png")';el.style.backgroundSize='400% 200%';el.style.backgroundPosition=`${daycare[src]?83.333:16.667}% 0%`;
    } else { el.style.backgroundImage=`url("${src}")`;el.style.backgroundSize='cover';el.style.backgroundPosition='center'; }
  }

  // Coordinates are in the same square artboards as stage.js. Mouth and eye
  // bounds follow the ink, including the asymmetry of three-quarter views.
  const ensemble = ['assets/rest-npcs.png',353,3,2];
  const daycare = ['assets/daycare-npcs.png',530,2,1];
  const cast = {
    Nick: {
      atlas:['assets/nik-walk-sheet.png',444,4,2], index:7, skin:'#f2a977', ink:'#2b100d',
      neck:[[155,128],[190,136],[222,160],[240,164],[245,155],[263,149],[282,145]],
      hand:[290,205,142], eyes:[[223,99,14,11],[261,99,8.5,10]],
      brows:["M205 87 Q213 68 240 83 Q242 91 236 89 Q219 82 205 87Z","M255 90 Q253 83 271 76 L272 84 L257 90Z"], mouth:[237,133,20,12], grin:1
    },
    David: {
      atlas:['assets/david-walk-sheet.png',444,4,2], index:7, skin:'#f6ac76', ink:'#401e16',
      neck:[[150,140],[172,150],[204,163],[237,177],[259,177],[279,159],[300,154]],
      eyes:[[223,108,14,8.8],[266,108,9,8]], brows:["M202 98 Q209 81 220 85 L242 91 Q247 99 241 101 Q219 94 202 98Z","M257 101 Q260 89 277 87 L279 98 Q270 96 257 101Z"],
      mouth:[242,148,19,5], grin:.4
    },
    'Ms. Shifty': {
      atlas:daycare,index:0,skin:'#bc603e',ink:'#300f0a',lip:'#852e28',
      neck:[[216,165],[252,164],[285,186],[313,193],[337,189]],
      eyes:[[287,126,17,9],[331,126,10,9]],brows:["M270 113 Q279 102 286 104 L308 110 L306 116 Q304 118 285 110 Q281 107 270 113Z","M322 116 L322 109 L338 103 L342 109 Q338 107 322 116Z"],
      mouth:[308,166,21,11],grin:.8
    },
    'Mrs. Busybody': {
      atlas:daycare,index:1,skin:'#ffa971',ink:'#210d11',
      neck:[[163,207],[213,205],[246,231],[267,247],[307,257],[345,255]],
      hand:[357,292,207], eyes:[[274,175,17.8,11.2],[327,175,13.5,10.3]], glasses:true,
      brows:["M252 142 Q266 125 277 138 Q293 153 297 149 Q296 163 286 159 L267 142 Q262 138 252 142Z","M309 149 Q312 153 321 139 Q326 131 332 135 L333 141 Q329 137 320 154 Q308 165 309 149Z"],mouth:[291,223,23,13],grin:-1
    },
    Chad: {
      hand:[252,168,117], atlas:ensemble,index:0,skin:'#f58a53',ink:'#410d12',lip:'#a72d38',
      neck:[[96,110],[137,122],[163,141],[196,152],[232,139],[253,113]],
      eyes:[[188,82,12,6],[225,82,9.5,6]],brows:["M179 71 Q182 65 193 70 L205 74 L203 78 Q199 79 187 72Z","M215 74 L230 67 L233 71 Q227 71 221 78 L215 78Z"],
      mouth:[206,111,13,8],grin:-.35
    },
    Henderson: {
      atlas:ensemble,index:1,skin:'#ffba8e',ink:'#28100d',
      neck:[[106,108],[146,115],[168,128],[194,133],[218,127],[236,114]],
      eyes:[[169,77,11,6.6],[203,77,8,6.5]],brows:["M154 71 Q155 59 172 65 Q185 72 186 64 Q186 77 175 73 Q165 67 154 71Z","M193 64 Q195 69 201 65 Q214 59 214 72 Q210 68 201 73 L193 74Z"],
      mouth:[186,110,20,6.5],grin:-.9
    },
    'Slick Rick': {
      atlas:ensemble,index:2,skin:'#90523b',ink:'#190d0c',lip:'#6e3d32',turned:true,
      eyes:[[148,62,8.6,4.5],[180,62,8,4.2]],brows:["M137 56 Q141 46 159 51 L159 55 Q146 52 137 56Z","M172 55 L173 51 Q187 47 191 56 Q185 53 172 55Z"],
      mouth:[165,94,13,7],grin:-.4
    },
    Carl: {
      neck:[[125,99],[158,103],[175,132],[200,138],[220,121],[222,110]], atlas:ensemble,index:3,skin:'#ffb887',ink:'#26100b',hand:[237,135,69],
      eyes:[[187,77,10.5,9.6],[215,78,8.1,8.6]],brows:["M175 67 Q181 54 193 64 L201 68 Q202 74 193 71 Q182 64 175 67Z","M208 72 Q210 61 220 62 L224 70 Q220 66 208 72Z"],
      mouth:[195,106,14,5],grin:-.55,beard:true
    },
    'Dr. Swindlah': {
      atlas:ensemble,index:4,skin:'#874827',ink:'#230c05',gold:true,
      eyes:[[162,67,8,3.4],[192,65,7,3.8]],brows:["M149 61 Q152 51 164 52 L173 51 Q173 57 165 57 Q155 56 149 61Z","M184 50 Q200 48 202 55 L187 55 Q184 54 184 50Z"],
      mouth:[179,98,10.5,4.5],grin:-1
    },
    Timmy: {
      hand:[202,162,115], atlas:ensemble,index:5,skin:'#ff9d66',ink:'#2c0d0e',
      neck:[[94,98],[131,99],[147,109],[170,113],[193,106]],
      eyes:[[154,68,9,8],[180,66,6.5,8]],brows:["M142 62 Q143 48 162 50 L162 55 Q149 53 142 62Z","M174 50 Q181 43 188 55 Q183 51 175 55Z"],
      mouth:[168,92,15,8.7],grin:1
    }
  };
  cast['Old Man Henderson']=cast.Henderson;
  cast['Conspiracy Carl']=cast.Carl;

  function expression({speaker,text=''}) {
    if (/fraud busted|case closed|got (it|you)|perfect|exactly/i.test(text)) return 'proud';
    if (/!|\b(what|wait|impossible|never|shredder)\b/i.test(text)) return 'alarm';
    if (/\?/.test(text)) return 'skeptical';
    if (['Ms. Shifty','Chad','Slick Rick','Dr. Swindlah'].includes(speaker)) return 'wary';
    if (/\b(same|fake|no|not|proof|fraud|every|all)\b/i.test(text) || speaker==='Mrs. Busybody') return 'firm';
    return 'neutral';
  }
  // One pose per short group of letters. Hold across consonants and breathe
  // at punctuation. The user can reveal the full line at any time.
  function speech(text,cursor) {
    if (!cursor || cursor>=text.length) return 'rest';
    const at=Math.floor((cursor-1)/5)*5;
    const word=text.slice(at,at+5).toLowerCase();
    if (/^[ .,?!…—]*[.,?!…—]/.test(word) || /^[pbm]/.test(word)) return 'shut';
    if (/oo|ou|ow|^o|^u/.test(word)) return 'round';
    if (/[aeiouy]/.test(word)) return /[aou]/.test(word) ? 'open' : 'wide';
    return 'teeth';
  }

  const actors=new WeakMap();
  function layer(parent,name) {
    const el=document.createElement('div');
    el.className=name;
    parent.appendChild(el);
    return el;
  }
  function build(root,model,options,receiver) {
    const [src,size,cols,rows]=model.atlas;
    const column=model.index%cols, row=Math.floor(model.index/cols);
    const cel=layer(root,'acting-cel');
    cel.setAttribute('aria-hidden','true');
    if(model===cast.Nick||model===cast.David)cel.dataset.agent=model===cast.Nick?'nik':'david';
    cel.style.setProperty('--sheet',`url("${src}")`);
    cel.style.setProperty('--atlas-size',`${cols*100}% ${rows*100}%`);
    cel.style.setProperty('--atlas-pos',`${column/(cols-1)*100}% ${rows===1?0:row/(rows-1)*100}%`);
    const point=([x,y])=>`${100*x/size}% ${100*y/size}%`;
    const direction=options.facing==='left' ? -1 : 1;
    cel.style.setProperty('--turn',direction*(model.turned?-1:1));
    const body=layer(cel,'acting-body');
    const torso=layer(body,'acting-paint');
    let head=body;
    const base=model.neck||[[0,0],[size,0]];
    // The two mattes overlap by a few painted pixels at the hinge. This
    // keeps the line unbroken through the nod and the follow-through.
    const lower=[[0,base[0][1]],...base,[size,base.at(-1)[1]]];
    if(model.neck){
      head=layer(body,'acting-head');
      head.style.transformOrigin=point(base[Math.floor(base.length/2)]);
      const top=layer(head,'acting-paint');
      top.style.clipPath='polygon('+[[0,0],[size,0],...lower.slice().reverse()].map(point)+')';
    }
    const right=[[size,size]];
    if(model.hand){
      const [x,y,h]=model.hand;
      const hand=layer(body,'acting-paint acting-hand');
      hand.style.transformOrigin=point([x,y]);
      hand.style.clipPath='polygon('+[[x-5,h],[size,h],[size,size],[x-5,size]].map(point)+')';
      right.unshift([size,h],[x,h],[x,size]);
      right.pop();
    }
    torso.style.clipPath='polygon('+[...lower.map(([x,y])=>[x,Math.max(0,y-3)]),...right,[0,size]].map(point)+')';
    const [left,rightEye]=model.eyes;
    const x=left[0]-30, y=left[1]-61;
    const w=rightEye[0]-x+28,h=model.mouth[1]-y+22;
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(w*3);
    canvas.height=Math.round(h*3);
    canvas.style.cssText=`position:absolute;left:${100*x/size}%;top:${100*y/size}%;width:${100*w/size}%;height:${100*h/size}%;`;
    head.appendChild(canvas);
    if(receiver) head.appendChild(receiver);
    const ctx=canvas.getContext('2d');
    ctx.scale(canvas.width/w,canvas.height/h);
    ctx.translate(-x,-y);
    const sheet=new Image();
    sheet.src=src;
    return {cel,body,model,ctx,sheet,source:[column*size,row*size,cols*size,rows*size]};
  }

  function paint(ctx,path,fill,stroke,width=1.8) {
    const p=new Path2D(path);
    if(fill){ctx.fillStyle=fill;ctx.fill(p);}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineJoin=ctx.lineCap='round';ctx.stroke(p);}
  }
  function soften(ctx,x,y,w,h,color) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(w,h);
    const fade=ctx.createRadialGradient(0,0,.74,0,0,1.05);
    fade.addColorStop(0,color);
    fade.addColorStop(1,color+'00');
    ctx.fillStyle=fade;
    ctx.fillRect(-1.1,-1.1,2.2,2.2);
    ctx.restore();
  }

  function mouth(ctx,m,pose,emotion) {
    if (pose==='rest' || (pose==='open' && (m===cast.Nick||m===cast.Timmy||m.glasses))) return;
    const [x,y,w,h]=m.mouth;
    const grin=m.glasses ? -1.4 : emotion==='wary' ? -.4 : m.grin;
    const ink=m.ink;
    ctx.save();
    ctx.translate(x,y);
    // Keep Rick's beard, Carl's moustache, and Swindlah's raised finger
    // intact. All three have a narrower moving area than their lip line.
    if(m.gold||m.beard||m===cast['Slick Rick']){
      const edge=m.gold ? 'M-11 5 Q-4 -7 9 -6 L5 2 L-6 4 Z' :
        m.beard ? 'M-14 3 Q-10 -6 12 -4 L12 3 Q0 2 -14 5 Z' :
          'M-14 2 Q-3 -8 4 -5 L14 2 Q4 9 -5 7 Z';
      ctx.clip(new Path2D(edge));
    }
    soften(ctx,0,0,w*1.36,h*1.55,m.skin);
    ctx.scale(w/20,w/20);
    const line=grin*4;
    const corner=-line;
    const lip=m.lip || ink;
    if(pose==='round'){
      paint(ctx,'M-9 -3 C-9 -12 8 -12 8 -3 C9 13 -10 13 -9 -3Z','#42121a',lip,m.lip?4:2.5);
      paint(ctx,'M-5 5 Q-1 1 5 4 Q1 10 -5 5','#d85254');
    } else if(pose==='shut'){
      const d=`M-19 ${corner-3} C-12 ${line-1} 9 ${line+1} 17 ${corner+1}`;
      if(m.lip)paint(ctx,d,null,lip,5.6);
      paint(ctx,d,null,ink,m.glasses?3.6:2.2);
      paint(ctx,'M-21 -4 Q-20 -9 -15 -8',null,'#7927187a',1.8);
      paint(ctx,`M-7 5 Q0 7 8 5 Q1 11 -7 5`,m.lip||'#79271866');
    } else {
      const height=pose==='open'?14:pose==='wide'?7:4;
      const peak=pose==='teeth'?-3:-5;
      const cx=pose==='open'?15:18.2;
      const arch=`M${-cx} ${corner+peak-1} Q-3 ${line+peak+2} ${cx} ${corner+peak}`;
      const shape=m.glasses
        ? arch+` Q-3 ${height-6} ${-cx} ${corner+peak-1}Z`
        : arch+` C${cx-3} ${height+1} ${-cx+4} ${height+3} ${-cx} ${corner+peak-1}Z`;
      if(m.lip)paint(ctx,shape,lip,lip,6);
      paint(ctx,shape,'#3b0b16',ink,m.glasses?3.6:2.5);
      ctx.clip(new Path2D(shape));
      const teeth=ctx.createLinearGradient(0,corner+peak-1,0,corner+peak+5);
      teeth.addColorStop(0,'#b9785a');
      teeth.addColorStop(.52,'#f7dcc5');
      teeth.addColorStop(1,'#fff9ee');
      paint(ctx,arch+` l-3 4 Q-2 ${line+peak+6} ${3-cx} ${corner+peak+3} Z`,m.gold?'#ffce4c':teeth);
      if(height>5)paint(ctx,`M-12 ${height} Q-9 ${height-10} 10 ${height-4} L12 14 H-10Z`,'#dc5963');
    }
    ctx.restore();
  }

  function face(actor,blink,lift) {
    const {ctx,model:m,sheet,source:[sx,sy,width,height],emotion,pose}=actor;
    if (!sheet.naturalWidth) return;
    ctx.save();
    ctx.resetTransform();
    ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
    ctx.restore();
    const poseBrow=({skeptical:[.78,0],alarm:[1,.78],wary:[.16,.65],proud:[.66,.5],firm:[-.2,.16],neutral:[0,0]})[emotion]||[0,0];
    m.brows.forEach((path,i)=>{
      const amount=Math.min(1.35,poseBrow[i]+lift*.54-blink*.17);
      if(Math.abs(amount)<.25) return;
      ctx.save();
      const brow=new Path2D(path);
      ctx.lineJoin='round';
      ctx.lineWidth=m===cast.Nick||m===cast.David?1.7:1;
      ctx.strokeStyle=ctx.fillStyle=ctx.shadowColor=m.skin;
      ctx.shadowBlur=6;
      ctx.fill(brow);
      ctx.stroke(brow);
      ctx.shadowBlur=0;
      const [x,y]=m.eyes[i];
      const raise=(m===cast['Mrs. Busybody']?5:m.atlas===ensemble?2.6:4.3)*amount;
      ctx.translate(x,y-raise);
      ctx.rotate((i===1?-.07:.07)*amount);
      ctx.translate(-x,-y);
      ctx.clip(brow);
      ctx.drawImage(sheet,-sx,-sy,width,height);
      ctx.restore();
    });
    // A glance carries the iris under the original painted lash. Stay inside
    // the white of the eye, especially on the witness with glasses.
    if(actor.look && blink<.28 && !m.gold && m!==cast['Slick Rick']){
      const [dx,dy]=actor.look;
      for(const [x,y,w,h] of m.eyes){
        ctx.save();ctx.translate(x,y);
        ctx.beginPath();ctx.ellipse(0,0,w*.9,h*.88,0,0,Math.PI*2);ctx.clip();
        ctx.fillStyle=m.glasses?'#e4f4ff':'#fffaf4';ctx.fill();
        ctx.translate(dx*w*.32,dy*h*.45);
        ctx.beginPath();ctx.ellipse(0,0,w*.51,h*1.07,0,0,Math.PI*2);
        ctx.fillStyle=m===cast.Nick?'#225888':m.ink;ctx.fill();
        ctx.beginPath();ctx.arc(1,-h*.36,Math.max(1.2,w*.16),0,Math.PI*2);
        ctx.fillStyle='white';ctx.fill();
        ctx.restore();
      }
    }
    if(blink>.02)m.eyes.forEach(([x,y,w,h],i)=>{
      ctx.save();
      ctx.translate(x,y);
      const skin=m.glasses?'#c5d9ec':m.skin;
      if(m.glasses){
        ctx.rotate(i===0?.2:-.2);
        ctx.scale(w/17,h/11);
        ctx.clip(new Path2D('M-17 -10 Q0 -13 17 -7 Q15 9 1 11 Q-15 11 -17 -10'));
        ctx.fillStyle=skin;ctx.fillRect(-18,-15,36,30);
        ctx.scale(17/w,11/h);
        ctx.rotate(i===0?-.2:.2);
      } else soften(ctx,0,0,w*1.39,h*1.48,skin);
      ctx.translate(0,h*.25*blink);
      if(blink<.7){
        ctx.save();
        ctx.scale(1,1-blink);
        ctx.beginPath();
        ctx.ellipse(0,0,w*1.1,h*1.14,0,0,2*Math.PI);
        ctx.clip();
        ctx.drawImage(sheet,-sx-x,-sy-y,width,height);
        ctx.restore();
      }
      if(blink>=.7)paint(ctx,`M${-w*.91} -1Q0 ${h*.66} ${w*.9} -1`,null,m.ink,Math.max(1.8,w*.19));
      ctx.restore();
    });
    if(pose==='rest' && (m===cast.Nick || m===cast.Timmy || m.glasses)) {
      // Keep the inked corners of their own smiles when they finish talking.
      // Close the jaw around the original teeth rather than replacing the face.
      const [x,y,w,h]=m.mouth;
      ctx.save();
      ctx.translate(x,y);
      soften(ctx,0,0,w*1.38,h*1.5,m.skin);
      ctx.scale(1,.65);
      ctx.beginPath();
      ctx.rect(-w*1.06,-h*.96,w*2.12,h*2.08);
      ctx.clip();
      ctx.drawImage(sheet,-sx-x,-sy-y,width,height);
      ctx.restore();
    } else mouth(ctx,m,pose,emotion);
  }

  function act(el,line,options={}) {
    clear(el);
    const model=cast[line.speaker];
    const closeUp=el.querySelector('.character-cel');
    if (!model||(!options.standalone&&!closeUp)) return;
    const receiver=closeUp?.querySelector('.stage-receiver');
    closeUp?.remove();
    const actor=build(el,model,options,receiver);
    actors.set(el,actor);
    const {cel,sheet}=actor;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const emotion=options.emotion||expression(line);
    const listener=!!options.listener;
    const reads=model===cast.David||model===cast.Timmy||model===cast.Chad;
    const glances=reads||emotion==='skeptical'||emotion==='wary'||listener;
    const text=line.text||'';
    const auto=options.standalone && !options.manual;
    const start=performance.now();
    const seed=(model.index+text.length)%7;
    const nativeDuration=Math.min(4800,Math.max(850,text.length*29));
    cel.dataset.mood=emotion;
    cel.classList.toggle('acting-listener',listener);
    cel.classList.toggle('acting-solo',!!options.standalone);
    cel.classList.toggle('acting-speaking',!listener);
    Object.assign(actor,{emotion,text,listener,pose:'rest',speaking:!listener&&!!text,accent:0});
    let nextBlink=emotion==='alarm'?970:540+seed*139;
    let previous='',frame;
    function tick(now) {
      if (actors.get(el)!==actor || !el.isConnected) return;
      if(motion.matches){
        if(previous!=='still'){
          actor.pose='rest';
          face(actor,0,0);
          previous='still';
        }
        return;
      }
      const t=now-start;
      if(auto&&actor.speaking) {
        if(t>=nativeDuration)rest(el);
        else cue(el,1+Math.floor(text.length*t/nativeDuration));
      }
      const dt=t-nextBlink;
      const blink=dt<0 || dt>158 ? 0 : Math.min(1,dt/52,(158-dt)/81);
      if(dt>158)nextBlink=t+2380+(seed*563+Math.floor(t))%2410;
      const beat=actor.speaking?Math.min(1,Math.max(0,1-(now-actor.accent)/230)):0;
      const brow=Math.max(beat,Math.max(0,1-Math.abs(t-(listener?390:235))/235));
      const look=glances?Math.max(0,Math.min(1,(t-60)/110,(590-t)/150)):0;
      actor.look=look>.1?[1-(reads?.98:1.6)*look,(reads?1.08:-.46)*look]:null;
      const key=actor.pose+' '+Math.round(blink*10)+' '+Math.round(brow*7)+' '+Math.round(look*6);
      if(sheet.naturalWidth && previous!==key){
        face(actor,blink,brow);
        previous=key;
      }
      frame=requestAnimationFrame(tick);
    }
    function updateMotion(){
      cancelAnimationFrame(frame);
      previous='';
      tick(performance.now());
    }
    sheet.onload=updateMotion;
    motion.addEventListener('change',updateMotion);
    actor.stop=()=>{
      sheet.onload=null;
      motion.removeEventListener('change',updateMotion);
      cancelAnimationFrame(frame);
    };
    tick(start);
  }

  function cue(el,cursor) {
    const actor=actors.get(el);
    if (!actor?.speaking) return;
    const pose=speech(actor.text,cursor);
    if(pose==='open' && actor.pose!==pose) actor.accent=performance.now();
    actor.pose=pose;
  }

  function rest(el) {
    const actor=actors.get(el);
    if (!actor) return;
    actor.speaking=false;
    actor.pose='rest';
    actor.cel.classList.remove('acting-speaking');
  }

  function clear(el) {
    const actor=actors.get(el);
    if(!actor)return;
    actor.stop();
    actor.cel.remove();
    actors.delete(el);
  }

  if (typeof module !== "undefined" && module.exports) module.exports={expression,speech,cast};
  // Keep each witness in the same stamped spot. The belt anchors the chest,
  // the neck carries the gaze, and the pointing hand finishes the gesture.
  const players=new WeakMap();
  function mount(button,name){
    const model=cast[name];
    if(!button || !model || players.has(button))return;
    const el=layer(button,'player-rig');
    el.setAttribute('aria-hidden','true');
    const actor=build(el,model,{room:true},null);
    const {cel,body,sheet}=actor;
    players.set(button,actor);
    cel.dataset.character=name;
    actor.head=cel.querySelector('.acting-head');
    actor.hand=cel.querySelector('.acting-hand');
    const hips={'Ms. Shifty':62,'Mrs. Busybody':63,Chad:56,Henderson:57,'Old Man Henderson':57,'Slick Rick':63,Timmy:55,'Dr. Swindlah':58};
    const hip=hips[name]||60;
    const base=layer(cel,'acting-paint');
    base.style.clipPath='inset('+hip+'% 0 0)';
    body.style.clipPath='inset(0 0 '+(99-hip)+'% 0)';
    body.style.transformOrigin='50% '+hip+'%';
    actor.pose='rest';actor.emotion='neutral';
    sheet.onload=()=>{
      sheet.onload=null;
      if(button.isConnected)button.classList.add('has-rig');
    };
  }
  function react(button,kind,direction=1) {
    const actor=players.get(button);
    if(!actor||reducedMotion.matches)return;
    const {body,head,hand,model:m,cel}=actor;
    actor.animations?.forEach(a=>a.cancel());
    actor.animations=[];
    const surprise=kind==='jump', talking=kind==='talk';
    const signed=direction*(m.turned?-1:1);
    const gesture=surprise ? -10 : talking ? 8 : 5;
    const duration=surprise?1140:talking?1250:1520;
    function animate(node,poses,delay=0){
      if(!node)return;
      const sequence=node.animate(poses,{delay,duration:duration-delay,easing:'cubic-bezier(.22,.55,.44,1)',fill:'none'});
      actor.animations.push(sequence);
    }
    animate(body,[
      {transform:'none'}, {offset:.14,transform:'scaleY(.95)'},
      {offset:.32,transform:'skewX('+(-gesture*signed)+'deg) scaleY('+(surprise?1.05:1.01)+')'},
      {offset:.62,transform:'skewX('+(-gesture*signed*.59)+'deg)'},{transform:'none'}
    ],85);
    animate(head,[{rotate:'0deg'},{offset:.15,rotate:gesture*signed+'deg'},
      {offset:.35,rotate:(surprise?-10:-2)+'deg'},{offset:.7,rotate:(talking?6:-5)+'deg'},{rotate:'0deg'}]);
    animate(hand,[{rotate:'0deg'},{offset:.2,rotate:'6deg'},
      {offset:.42,rotate:(surprise?-23:-14)+'deg'},{offset:.7,rotate:'-8deg'},{rotate:'0deg'}],160);
    actor.emotion=surprise?'alarm':talking?'firm':'skeptical';
    cancelAnimationFrame(actor.frame);
    const start=performance.now()+(surprise&&button.classList.contains('npc-witness')?165:0);
    let last=0;
    function tick(now){
      if(!button.isConnected)return;
      const u=(now-start)/duration;
      if(u>=1||reducedMotion.matches){actor.pose='rest';actor.emotion='neutral';actor.look=null;face(actor,0,0);return;}
      if(u>=0&&now-last>36){
        const rise=Math.max(0,Math.min(1,u*10,(1-u)*4));
        actor.look=[signed*rise, (surprise?-1:m===cast.Timmy?.9:-.22)*rise];
        actor.pose=talking?['shut','open','shut','wide','round'][Math.floor(u*13)%5]:surprise&&u>.17&&u<.74?(m.glasses||m.beard?'teeth':'round'):'rest';
        face(actor,Math.max(0,1-Math.abs(u-.22)*13),rise);
        last=now;
      }
      actor.frame=requestAnimationFrame(tick);
    }
    tick(start);
  }
  return {set,act,cue,rest,clear,mount,react};
})();
