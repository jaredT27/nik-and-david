// Optional places off the investigation route. Only the small, validated progress
// records go in a save. All the theatre (focus, animation, hover) lives here.
(function () {
  'use strict';
  const names={hq:'The film archive',daycare:'The music corner',charity:'Marina Vista',seniors:'The lunch counter',finale:'Tower roof'};
  const souvenirs={hq:'First edition',daycare:'Rain stick',charity:'Captain’s pin',seniors:'Golden pickle',finale:'Pocket moon'};
  const doors={
    hq:['Archive',6.5,52], daycare:['Classroom',45.8,35.5], charity:['Marina',64.5,36],
    seniors:['Kitchen',78,12], finale:['Rooftop',89,19]
  };
  const keys=Object.keys(names);
  const score='2031', order='1321';
  const starts={
    hq:{power:false,film:false,frame:0}, daycare:{shade:false,notes:''},
    charity:{hook:false,crane:0,depth:0,nest:0,beacon:false}, seniors:{ticket:false,stack:''},
    finale:{mirror:0,prism:0,beam:false}
  };
  const goals={
    hq:'Find the first photo ever taken by the Hotline Herald.',
    daycare:'Teach the classroom bird its missing tune.',
    charity:'That’s the captain’s hat. So where’s the captain?',
    seniors:'Build Carl’s usual and ring the bell.',
    finale:'Bounce the moonbeam into the rooftop telescope.'
  };
  function normalize(raw){
    const out={};
    for(const key of keys){
      const src=raw?.[key];
      if(!src || typeof src!=='object') continue;
      const o=out[key]={won:src.won===true, extra:src.extra===true, gag:src.gag===true};
      for(const [field,start] of Object.entries(starts[key])){
        let value=src[field];
        if(typeof start==='boolean') value=value===true;
        else if(typeof start==='number') value=Number.isInteger(value)&&value>=0&&value<4 ? value : start;
        else if(typeof value!=='string'||!(/^[0-3]{0,4}$/).test(value)) value=start;
        o[field]=value;
      }
      if(key==='daycare'&&!score.startsWith(o.notes)) o.notes='';
      if(key==='charity'){
        o.depth=o.depth===1?1:0;
        o.hook=!!(o.depth&&o.crane===2&&o.hook&&!o.won);
      }
    }
    return out;
  }
  function clue(k,s){
    if(k==='charity'&&s.won&&s.nest<3)return [
      'The gull is still looking for something. Try asking him.',
      'The little bottle in the water matches the one in his picture.',
      'A chick in a paper boat! Send it back to the gull.'
    ][s.nest];
    if(s.won) return 'You earned the '+souvenirs[k]+'. Try the other objects in the room.';
    switch(k){
      case 'hq': return !s.film?'The film is in a round can. Check the shelves.':!s.power?'Turn on the projector with its red switch.':s.frame!==3?'Turn the brass crank. Look for the photo marked № 1.':'Take a print using the print button under the screen.';
      case 'daycare': return !s.shade?'Pull the striped cord to roll up the map.':'Read the shapes from left to right. Play the matching bars under the bird.';
      case 'charity': return s.depth?'Wind up the hook before moving the crane.':s.crane!==2?'Use the two arrows to line up the hook with the floating hat.':'Lower the hook with the red winch. Then wind it back up.';
      case 'seniors': return !s.ticket?'Pull the pink ticket on the order rail.':s.stack===order?'Ring the silver bell to serve it.':'Read the ticket from the top. Use the plate to take off the last topping.';
      case 'finale': return s.beam&&s.mirror===1&&s.prism===2?"Look into the telescope.":!s.beam?'Open the round shutter in front of the moon.':s.mirror!==1?'Turn the left mirror until its beam hits the upper mirror.':'Turn the upper mirror toward the lens on the right.';
    }
  }
  // Return the line and sound for this beat. A wrong move never advances a case,
  // consumes evidence or changes the permanent result of a completed visit.
  function act(k,s,id){
    const win=(line)=>{s.won=true;return [line,'clue'];};
    if(k==='charity'){
      if(id==='extra'){
        if(!s.nest)s.nest=1;
        s.extra=!s.extra;
        return [[null,'He’s a carrier gull. Is that his bottle in the water?','He’s calling to that little bird in the boat.','Two gulls. One pair of sea legs between them.'][s.nest],'gag-squeak'];
      }
      if(id==='bottle'){
        if(s.nest===3)return ['The little boat is made from a yacht menu. The sardines are market price.','page'];
        if(s.nest===2){s.nest=3;return ['First rescue of the season! The captain’s a little short for the job.','clue'];}
        s.nest=2;
        return ['A message from a castaway! Let’s send the little ship back to Dad.','gag-juice'];
      }
      if(id==='beacon'){
        s.beacon=!s.beacon;
        if(!s.beacon)return ['Lights out. That crab just tucked himself in.','key'];
        if(s.nest<2){
          s.nest=1;
          return ['That red anchor’s on the bottle, too. Looks like our gull has a delivery!','key'];
        }
        return [s.nest===2?'The lighthouse keeper spotted a tiny castaway. Dad’s waiting on the dock.':'Somebody’s waving back from the rocks. With both claws.','key'];
      }
    }
    if(id==='extra'||id==='gag'){
      s[id]=!s[id];
      const lines={
        hq:[['The fern was wearing a wire. That explains the reception.','Our only source with roots.'],['That clock runs on deadline time.','Now it’s yesterday. We’re early!']],
        daycare:[['This globe only shows places with recess.','I found the Sea of Tranquility. It’s nap time.'],['That worm has a library card.','He’s starting his second volume.']],
        charity:[['A gull just billed us for parking.','He validates. With his feet.'],['Every yacht needs a foghorn. Sorry, Cleveland.','That one was an apology.']],
        seniors:[['A tomato with stage fright.','Back under cover.'],['It’s the lunch rush! One fly.','He packed his own lunch.']],
        finale:[['The bat works nights.','He’s on his lunch break.'],['There’s a tiny office up here.','The rent just went up another floor.']]
      };
      return [lines[k][id==='extra'?0:1][s[id]?0:1],id==='extra'?'gag-squeak':'gag-chair'];
    }
    switch(k){
      case 'hq':
        if(id==='can'){
          if(s.film)return ['That was the last reel. The others are just cookies.','gag-jar'];
          s.film=true; return ['It fits! Who labeled this roll “Do not develop until Tuesday”?','gag-cabinet'];
        }
        if(id==='switch'){s.power=!s.power;return [s.power?s.film?'We have a picture!':'Light, camera… we’re missing the film.':'I love a good blackout ending.','key'];}
        if(id==='crank'){
          if(!s.film)return ['No film. I’m just exercising one wrist.','gag-chair'];
          s.frame=(s.frame+1)%4;
          return [s.power?['Our old office. Look at all the floor.','A thumb. Award-winning composition.','Someone taught the intern to use the timer.','Number one! Let’s print it.'][s.frame]:'A click in the dark. Where’s the light switch?','counter'];
        }
        if(id==='print'){
          if(!s.film||!s.power)return ['I can print a blank. We could also just save the paper.','question'];
          if(s.frame!==3)return ['Check the number on the picture. We want the first one.','page'];
          return win('Our first front page! The editor had whiskers.');
        }
        break;
      case 'daycare':
        if(id==='cord'){s.shade=!s.shade;return [s.shade?'Somebody wrote sheet music in crayon.':'Back to geography.','page'];}
        if(id.startsWith('bar')){
          const n=id.slice(3);
          if(s.won)return ['Encore! Take it away, Professor Beak.','gag-piano'];
          if(!s.shade)return ['A bird with stage fright. Maybe the map is hiding his music.','gag-piano'];
          const candidate=s.notes+n;
          s.notes=score.startsWith(candidate)?candidate:n===score[0]?n:'';
          if(s.notes===score)return win('He knows the whole song! And apparently the drum solo.');
          return [candidate!==s.notes?'He’s shaking his head. Start with the first shape.':['','One note. He’s listening.','That’s two!','One more…'][s.notes.length],'gag-piano'];
        }
        if(id==='bird')return [s.won?'He wants an agent. Ten percent of the sunflower seeds.':'He keeps looking up at that map.','gag-squeak'];
        break;
      case 'charity':
        if(id==='hat')return [s.won?'Dry as a bone. Smells like tuna.':'Out of reach. That little crane might do it.','gag-juice'];
        if(id==='winch'){
          s.depth=1-s.depth;
          if(s.depth){
            s.hook=!s.won&&s.crane===2;
            return [s.hook?'Got it! Wind that hook back up.':'We caught some very fresh seawater.','gag-juice'];
          }
          if(s.hook){s.hook=false;return win('One soggy cap and a shiny pin! I hereby promote myself.');}
          return ['Hook up. Now we can slide it along the rail.','counter'];
        }
        if(id==='left'||id==='right'){
          if(s.depth)return ['The line’s down. Let’s wind it in first.','question'];
          const next=s.crane+(id==='left'?-1:1);
          if(next<0||next>3)return ['End of the line, Captain.','stamp'];
          s.crane=next;return [!s.won&&next===2?'Right over the brim!':'Steady as she goes.','gag-cabinet'];
        }
        break;
      case 'seniors':
        if(id==='ticket'){s.ticket=true;return ['Pickles on both ends. I respect the symmetry.','page'];}
        if(id==='bell'){
          if(s.won)return ['Our compliments to the chef. Both of us.','gag-award'];
          if(!s.ticket)return ['Better read Carl’s ticket first.','gag-award'];
          if(s.stack!==order)return ['Carl’s sending it back. Check the order. Tap the plate to undo a layer.','gag-award'];
          return win('One Carl special! He left us a tip from the pickle jar.');
        }
        if(id==='plate'){
          if(s.won)return ['Only crumbs and an excellent review.','page'];
          s.stack=s.stack.slice(0,-1); return [s.stack?'One layer off.':'We’re back to bread.','page'];
        }
        if(id.startsWith('food')){
          if(s.won)return ['Kitchen’s closed. The chef’s taking a bow.','gag-piano'];
          if(s.stack.length===4)return ['Four layers high. Ring the bell or take a layer off.','question'];
          s.stack+=id.slice(4);
          return [['Tomato. Technically a fruit salad.','Pickle. Excellent crunch.','Swiss. I counted all the holes.','Lettuce. A structural leaf.'][id.slice(4)],'stamp'];
        }
        break;
      case 'finale':
        if(id==="lens"&&s.beam&&s.mirror===1&&s.prism===2)return win("The moon just winked at us! I’m counting that as a witness.");
        if(id==="lens")return [s.won?'There’s a face on the moon. It’s winking.':'No light. The lens needs a beam from above.','scan'];
        if(id==='moon'){s.beam=!s.beam;return [s.beam?'A moonbeam on tap.':'Good night, moon.','key'];}
        if(id==='mirror'||id==='prism'){
          s[id]=(s[id]+1)%4;
          return [!s.beam?'I can hear it turn. Where’s the light?':id==='mirror'&&s.mirror===1?'That one’s lined up. Now the upper mirror.':s.mirror===1&&s.prism===2?'The telescope is glowing. Take a look!':'Another quarter turn.','counter'];
        }
    }
    return ['Worth a closer look.','select'];
  }

  // The same 1100 × 540 field is used for the ink, paint and hit rectangles.
  const ink='#342331', cream='#fff1cb', gold='#ffc34c', red='#f35543', blue='#47b6c9', teal='#227775';
  const path=(d,f='none',stroke=ink,w=3)=>`<path d="${d}" fill="${f}" stroke="${stroke}" stroke-width="${w}"/>`;
  const box=(x,y,w,h,f,r=4,b=3,st=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${st}" stroke-width="${b}"/>`;
  const oval=(x,y,a,b,f,w=3,st=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${st}" stroke-width="${w}"/>`;
  const dot=(x,y,r,f,w=3,st=ink)=>oval(x,y,r,r,f,w,st);
  const txt=(x,y,t,size=18,c=ink)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" font-weight="900" fill="${c}" stroke="none">${t}</text>`;
  const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const at=(x,y,art,scale=1,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${art}</g>`;
  const anim=(cls,art)=>`<g class="ex-${cls}">${art}</g>`;
  const glint=(x,y,k=1)=>at(x,y,anim('twinkle',path('M0 -19Q0 -1 14 0Q1 1 0 19Q-1 1 -14 0Q0 -1 0 -19','#fffad6','none')),k);
  const shadow=(x,y,a,b)=>oval(x,y,a,b,'#36182f48',0);
  const grad=(id,...colors)=>`<linearGradient id="ex-${id}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const paint=id=>'url(#ex-'+id+')';
  const wood=paint('wood'), brass=paint('brass'), silver=paint('silver'), cherry=paint('red'), dark=paint('dark'), mint=paint('mint');
  const defs=()=>'<defs>'+grad('wood','#ffc06a','#d08143','#9f4e35')+grad('brass','#fffbc2','#ffcf5f','#e98626')+
    grad('silver','#fffde3','#a7bbc3','#718090')+grad('red','#ffb977','#f6503a','#ab2842')+grad('dark','#5a6170','#192535')+
    grad('mint','#69d6bd','#308e87','#1c585d')+grad('sky','#548cce','#83e4ec','#fff4bb')+grad('sunset','#574791','#e77981','#ffaf67','#ffd580')+
    grad('night','#21173f','#694397','#fa8692')+grad('water','#f7b668','#4fb3b3','#1a7c9c','#133b61')+
    grad('wall','#406c69','#789b70','#364750')+grad('chalk','#19454c','#357668')+
    grad('film','#fff6bd','#f6c77c')+grad('tile','#72c9ca','#caebd5')+
    '<radialGradient id="ex-glow"><stop stop-color="#fff9b0"/><stop offset="1" stop-color="#fff7c7" stop-opacity="0"/></radialGradient></defs>';
  const screw=(x,y)=>dot(x,y,5,silver,1.7)+path('M'+(x-2)+' '+(y+2)+'l4 -4','none',ink,1.5);
  const pin=(x,y,c=red)=>dot(x,y+3,8,ink,0)+dot(x,y,8,c,2)+dot(x-2,y-3,2,cream,0);
  function plaque(x,y,w,label,c=cream){
    return at(x,y,box(-w/2,-16,w,35,'#6b3432',6)+box(-w/2,-19,w,34,c,6)+screw(12-w/2,-2)+screw(w/2-12,-2)+txt(0,4,label,17));
  }
  function eyes(x,y,k=1){
    return at(x,y,anim('blink',oval(-8,0,9,12,'white',2)+oval(8,0,9,12,'white',2)+oval(-5,1,4,7,ink,0)+oval(11,1,4,7,ink,0)+dot(-4,-2,2,'white',0)+dot(12,-2,2,'white',0)),k);
  }
  function countertop(y,base=wood){
    return path('M-10 '+y+'H1110V550H-10Z',base)+rep(4,i=>path('M0 '+(y+12+i*36)+'H1100','none','#4b25285c',2))+
      rep(20,i=>at(i*173%1080,y+5+(i*177%Math.max(10,530-y)),path('M0 0q20 -4 60 0l-26 2','none','#fff8bf42',2)));
  }
  function curtains(c){
    return path('M0 0H1100V16Q913 56 787 13Q678 44 543 14Q366 47 293 12Q117 51 0 15Z',c)+
      rep(2,i=>`<g transform="translate(${1100*i} 0) scale(${i?-1:1} 1)">`+
      path('M-6 -5H116Q121 78 20 222Q64 371 44 528L0 547Z',c)+path('M81 -1Q85 67 16 200M40 0Q51 51 0 143M14 243Q35 290 26 422','none','#441e393f',7)+
      path('M0 201L31 211L25 238L-8 230Z',brass)+'</g>');
  }
  function skyline(y,night=false){
    return rep(27,i=>{
      const h=36+(73*i)%111;
      return at(i*44-28,y,box(0,-h,56,h,night?['#323665','#413567','#392850'][i%3]:['#68899e','#78899b','#9e8e9d'][i%3],1,1,night?'#241e46':'#637585')+
        box(11,-h-13,24,13,night?'#383661':'#8790a0',0,0)+rep(Math.floor(h/14),j=>rep(3,n=>box(7+n*12,7+j*14-h,6,7,(n+j+i)%3?'#fff8bb88':'#2a2b5700',1,0))));
    });
  }
  function plant(x,y,peek=false,k=1){
    return at(x,y,shadow(0,3,62,13)+anim('sway',rep(7,i=>at(0,-51,path('M0 0Q-29 -80 15 -94Q44 -78 37 -40Q22 -56 9 -53L0 0Z',i%2?mint:'#97bf58')+
      path('M0 0Q-5 -93 14 -82','none','#315c4d',2),.78+i%3*.1,(i-3)*22)))+
      path('M-35 -58H35L26 -3Q0 10 -26 -3Z',cherry)+box(-41,-72,82,21,'#fb9760',6)+path('M-23 -41L-18 -13','none','#ffd88f',6)+
      (peek?eyes(4,-94,1.25)+path('M-6 -82q10 19 19 0',ink):''),k);
  }
  function clock(x,y,wrong){
    return at(x,y,shadow(4,6,57,57)+dot(0,0,53,wood)+dot(0,0,44,cream)+rep(12,i=>at(0,0,path('M0 -35v-5'),1,i*30))+
      path(wrong?'M-22 11L0 0L-28 -12':'M-17 -16L0 0L26 -14','none',ink,5)+dot(0,0,5,red,2)+glint(-35,-27,.65));
  }
  function cat(x,y,k){
    return at(x,y,path('M-45 34Q-58 12 -44 -8L-53 -50L-17 -27Q3 -31 14 -28L49 -54L44 -5Q63 36 23 43Q-22 53 -45 34Z',brass)+
      path('M-25 -26L-12 -10L-8 -30M0 -29L7 -10L11 -27',wood,ink,2)+oval(-9,21,16,14,cream,0)+oval(9,21,16,14,cream,0)+eyes(-2,-1,1.35)+
      path('M-10 13Q0 9 10 13L0 22Z',ink)+path('M-23 20L-60 13M-23 24L-58 27M23 19L58 15M23 25L57 32','none',ink,2),k);
  }
  function archive(s,hit){
    const lit=s.film&&s.power;
    hit('can','Open the film can',74,230,151,85);
    hit('extra','Investigate the fern',46,335,161,163);
    hit('gag','Adjust the clock',355,37,96,94);
    hit('switch','Projector switch',341,383,98,79);
    hit('crank','Wind the film',467,338,133,129);
    hit('print','Print the picture',728,386,189,76);
    const reel=(x,y,loaded)=>at(x,y,dot(0,0,84,dark)+dot(0,0,78,silver)+
      at(0,0,rep(6,i=>at(0,0,oval(0,-47,19,23,loaded?'#4a2f39':'#677977',3),1,i*60))+
      dot(0,0,17,brass)+screw(0,0),1,s.frame*43)+path('M-69 -17Q-47 -86 20 -69','none',cream,4)+glint(-45,-57,.6));
    const film=lit?box(605,132,414,226,paint('film'),4)+
      (s.frame===3?at(812,247,box(-133,-94,267,186,cream,1)+txt(0,-65,'HOTLINE HERALD',23)+path('M-122 -54H122')+
        rep(7,i=>path('M52 '+(-36+15*i)+'h63','none','#774731',5))+cat(-37,11,1.08)+txt(-37,77,'NEW EDITOR!',16),1,-4):
        [skyPicture(),at(776,360,path('M-47 -3Q-99 -160 -35 -197Q12 -226 35 -157L81 -4Z','#e6905d')+
          oval(-8,-148,34,43,'#ffd09f')+path('M-47 -78l74 -21')),clock(816,239,true)][s.frame])+
        txt(982,337,'№ '+(4-s.frame),22):txt(811,245,'THE HERALD',35,'#fff1c463');
    function skyPicture(){return at(804,261,box(-109,-59,213,121,wood,0)+path('M-146 -53L0 -116L143 -53Z',cherry)+
      box(-77,-27,60,89,mint)+box(2,-27,72,55,cream)+path('M37 -26v54M2 0h70')+txt(0,-70,'HQ',21,cream));}
    return box(-5,-5,1110,550,paint('wall'),0,0)+rep(20,i=>path('M'+(i*60)+' 0V490','none','#162f362f',3))+
      path('M162 0H466L403 78H141Z','#263638')+box(-17,28,311,378,wood)+box(-9,56,279,329,'#4c3330')+
      rep(8,i=>at(13+29*i,190,box(0,-92-i%3*9,25,93+i%3*9,[teal,red,'#aa884e','#4a6983'][i%4])+box(4,-77,17,41,cream,1,1)+path('M6 -15h13','none',gold),1,i%2?1:-2))+
      box(-7,190,286,19,wood)+box(-6,311,285,15,wood)+
      at(149,280,oval(0,21,69,12,ink)+box(-69,-19,138,37,silver)+oval(0,-17,69,17,dark)+
        (s.film?txt(0,14,'EMPTY',11):oval(0,-29,72,19,silver)+plaque(0,-13,104,'FILM',gold)+glint(37,-44)))+
      at(403,83,clock(0,0,s.gag),.81)+plaque(735,73,230,'PHOTO ARCHIVE')+
      box(579,109,462,274,dark,7)+box(605,132,414,226,s.power?cream:'#566064')+film+box(558,95,508,24,wood)+box(562,368,499,19,wood)+
      countertop(437)+shadow(423,482,186,23)+plant(122,497,s.extra,1.05)+
      (s.power?path('M557 294L606 133H1018V358H606L557 325Z','#fff5af46','none')+rep(12,i=>glint(568+(i*47)%294,195+(i*107)%167,.28)):'')+
      path('M315 280L368 160L461 275M434 269L487 168L512 249',dark)+reel(329,201,s.film)+reel(490,186,s.film)+
      box(301,283,245,199,dark,27)+box(290,267,244,195,mint,24)+box(304,281,212,163,'#397e7e',19)+
      box(490,268,71,86,dark,12)+box(534,259,32,104,brass,8)+path('M550 268v67','none',cream,4)+
      rep(5,i=>box(332,299+i*13,105,6,'#173a45',3,1))+screw(319,287)+screw(509,440)+
      dot(389,405,35,dark)+dot(389,405,27,s.power?brass:cherry)+path('M377 404A13 13 0 1 0 401 404M389 389v16','none',cream,4)+
      dot(506,385,33,brass)+at(506,385,box(-12,-11,76,22,brass,10)+dot(59,0,19,cherry)+screw(0,0),1,[3,44,86,-36][s.frame])+
      shadow(819,467,132,16)+box(707,415,225,53,dark,14)+box(727,401,184,49,cherry,10)+txt(817,433,'PRINT',26,cream)+
      (s.won?at(990,447,box(-52,-62,104,123,cream)+cat(0,-8,.77)+txt(0,48,'№ 1'),1,8):'')+curtains('#7d343d');
  }
  const colors=[cherry,mint,brass,'#79a5ef'];
  const shapes=['Circle','Triangle','Star','Square'];
  function glyph(i){
    return [dot(0,0,22,cream),path('M0 -24L25 18H-25Z',cream),path('M0 -28L9 -9L29 -7L14 7L18 27L0 17L-18 27L-14 7L-29 -7L-9 -9Z',cream),box(-20,-20,40,40,cream)][i];
  }
  function music(s,hit){
    hit('cord',s.shade?'Lower map':'Pull the map cord',746,95,84,190);
    hit('bird','Professor Beak',819,134,200,224);
    hit('extra','Spin the globe',62,100,170,200);
    hit('gag','Peek inside a book',57,358,182,140);
    const bars=rep(4,i=>{
      const x=335+i*132,y=410,h=85-i*9;
      hit('bar'+i,shapes[i]+' note',x-60,y-h,120,2*h);
      return anim('bar'+i,at(x,y,box(-56,-h+13,112,h*2,'#442e3e',17)+box(-56,-h,112,h*2,colors[i],17)+
        path('M-45 '+(22-h)+'q0 -12 14 -12h60','none','#fffaed99',5)+glyph(i)+screw(0,17-h)+screw(0,h-17),1,i*3-5));
    });
    const globe=at(141,189,shadow(0,106,63,11)+path('M-34 -88A96 96 0 1 1 -36 90L-28 81A85 85 0 0 0 -26 -78Z',brass)+
      box(-12,76,23,29,wood)+oval(0,101,55,9,brass)+at(0,0,dot(0,0,76,blue)+
        path('M-65 -39Q-49 -36 -43 -56L-2 -63L18 -45L-3 -34L-8 -21L-39 -16L-34 4L-50 -11Z M-26 5L-5 6L13 26L-12 60L-23 30L-42 18Z M32 -4Q60 -39 71 -14L69 17L43 41Z','#98c560',teal,1.5)+
        oval(0,0,76,23,'none',2,'#defcff66')+oval(0,0,27,76,'none',2,'#defcff66')+path('M-62 -21Q-49 -51 -27 -58','none','#fffeca91',7),1,s.extra?165:-18)+(s.extra?eyes(0,-6,1.45):'')+glint(-44,-48,.8));
    const bird=at(913,252,path('M-17 48L-14 90M11 52L20 88M-23 89l19 0M13 90h25','none','#844537',7)+
      anim(s.won?'hop':'breathe',path('M38 6L110 -16L76 15L99 23L42 36Z',mint)+
      path('M-58 3Q-82 -50 -30 -80L-53 -114L-6 -91L5 -118L25 -79Q61 -70 59 1Q49 78 -6 71Q-63 62 -58 3Z',mint)+
      oval(-13,32,34,32,'#fff1a3',0)+path('M12 -8Q40 -28 67 23Q20 38 12 -8Z','#277179')+eyes(-25,-42,1.7)+
      path(s.won?'M-35 -24L-75 -16L-36 7Z':'M-35 -24L-75 -15L-36 -8Z',brass)+
      (s.won?path('M-35 -15L-62 -13L-37 -2Z','#a21b3a')+at(38,-53,anim('float',txt(0,0,'♫',56,cream))):'')));
    return box(-9,-5,1120,555,paint('tile'),0,0)+rep(19,i=>box(i*64,0,30,410,'#ffffbc32',0,0))+
      box(0,273,1100,114,'#e39146')+rep(25,i=>box(46*i,270,47,120,wood,1,1))+box(-6,263,1116,23,wood)+
      path('M817 34L1080 17V269L814 281Z',wood)+box(834,49,225,205,paint('sky'))+dot(1008,99,34,brass)+
      path('M836 174Q905 129 954 179Q1028 123 1057 178V252H836Z','#71ba57')+box(933,47,16,211,cream)+box(832,144,231,15,cream)+
      globe+box(0,297,257,22,wood)+box(232,37,533,246,wood,9)+box(246,51,505,216,paint('chalk'),1)+
      path('M288 99Q462 81 680 94M288 119Q462 101 680 114M288 139Q462 121 680 134M288 159Q462 141 680 154M288 179Q462 161 680 174','none','#eef4b552',2)+
      rep(4,i=>at(325+115*i,139,dot(0,0,42,colors[score[i]])+glyph(score[i])+
        (i<s.notes.length?path('M-12 63l11 12l19 -25','none',cream,8):dot(0,65,6,'#fff7cb66',0)),1,5-i*3))+
      box(595,255,49,9,cream,3,1)+box(353,248,77,15,'#b61441')+
      (!s.shade?at(262,58,box(0,0,469,181,'#ffedac',1)+box(11,8,447,162,'#77cbd1',1,1)+
        path('M49 62Q51 20 109 34L166 24L179 54L135 72L108 90L119 117L80 89Z M125 94L169 99L186 118L152 156L137 127Z M230 74L239 54L269 57L292 36L412 42L428 70L385 76L339 97L324 74L304 92L281 90L286 116L263 145L247 104L213 102L211 83Z M374 121L411 115L426 139L378 150Z','#94bf58','#638549',2)+
        path('M44 127Q206 51 305 112T431 75','none','#fd694d',3)+pin(44,127)+pin(431,75)+box(-4,175,477,15,wood),1,1):'')+
      box(252,46,493,26,cream,11)+path('M747 61Q796 57 788 127V208','none',ink,5)+
      path('M788 96v106','none',cream,3)+at(788,212,anim('sway',path('M0 -11Q-25 -10 -19 20L-26 49H26L19 20Q25 -10 0 -11Z',cherry)+box(-20,6,40,12,cream)+glint(-9,-1,.6)))+
      countertop(336)+shadow(523,482,294,42)+box(298,351,479,110,wood,24)+bars+bird+
      rep(3,i=>at(138,467-i*39,box(-87,-20,171,40,[cherry,brass,mint][i],10)+box(-74,-14,149,26,cream,4,1)+path('M-67 -5h94m-82 9H25','none','#9d805d',2),1,i*5-6))+
      (s.gag?at(145,370,path('M-8 5Q-28 -43 1 -52Q40 -49 16 -20L13 8Z','#f99690')+eyes(7,-46,1.13)+path('M-5 -32q9 10 15 0')):'')+
      at(926,425,shadow(0,52,109,15)+path('M-91 -69L92 -68L77 48Q-3 70 -81 50Z',cherry)+box(-97,-82,194,21,brass)+txt(1,0,'PROFESSOR',19,cream)+txt(0,31,'BEAK',31,cream),1,-3)+
      path('M0 65Q306 -2 558 12Q887 38 1100 1','none',ink,3)+rep(13,i=>at(17+i*91,Math.max(9,60-16*i),path('M-27 -8L-5 44L29 -8Z',colors[i%4]),1,i%2?4:-8));
  }
  function marina(s,hit){
    const centers=[457,628,799,970], cx=centers[s.crane],hy=s.depth?405:184;
    hit('left','Move hook left',69,369,84,85);
    hit('right','Move hook right',154,369,86,85);
    hit('winch',s.depth?'Wind up the hook':'Lower hook',250,340,155,142);
    hit('extra',s.nest===3?'Meet the family':'Talk to the gull',92,127,188,155);
    hit('bottle',s.nest<2?'Message in a bottle':s.nest===2?'Send the chick home':'Read the paper boat',500,356,188,123);
    hit('beacon',s.beacon?'Dim the lighthouse':'Light the beacon',954,121,139,174);
    hit('gag','Sound the yacht horn',472,180,125,89);
    hit('hat',s.won?'Claimed cap':'Captain’s cap',s.won?280:732,s.won?218:372,132,87);
    // This postal mark is the same on the keeper's tower, the sealed note
    // and the gull's satchel. It remains readable without motion or a hint.
    const seal=anim('seal',path('M-22 -3Q-25 -14 -15 -18Q-9 -26 0 -23Q14 -26 18 -16Q26 -12 22 1Q25 11 17 16Q15 25 4 23Q-7 27 -15 19Q-24 16 -21 7Z',cherry,ink,2.7)+
      dot(0,0,18,'#b32539',2,'#ff9370')+path('M0 -6V12M-7 -4H7M-11 3Q0 17 11 3M-11 7V2L-7 4M11 7V2L7 4','none','#ffeb85',3.4)+dot(0,-9,3.1,'none',3,'#ffeb85'));
    const bottle=path('M-51 -4Q-55 -26 -31 -26H14Q28 -25 32 -12H58V12H32Q28 25 14 26H-31Q-55 26 -51 -4Z',mint)+
      box(-39,-21,59,42,cream,6,2)+path('M-38 -17L-6 2L19 -17M-16 -3L-38 17M4 -3L18 17','none','#9a5c42',2)+at(-4,0,seal,.82,21)+
      box(52,-15,11,30,blue,3,2)+box(63,-11,13,22,wood,3,2)+path('M-41 -10Q-44 -20 -30 -20H10','none','#fffddd',4);
    const chick=path('M-26 -11Q-37 -37 -7 -43L-16 -55L1 -48L6 -60Q13 -49 12 -44Q39 -38 28 -13L42 -6Q28 25 -6 19Q-28 17 -26 -11Z','#ffe18b')+
      eyes(-8,-26,.88)+path('M-13 -16L-44 -10L-12 -5Z',cherry)+path('M3 1Q10 -16 26 -2Q21 10 3 1Z',brass);
    const boat=path('M-87 -22L-35 -9L8 -50L61 -17L81 -23L54 21L-43 29Z',cream)+path('M-87 -22L-15 1L81 -23L55 21L-43 29Z','#ffbf6d')+
      path('M-15 1L-43 29M-39 -5L10 -48L26 -10Z',cream)+path('M-54 -3l16 6M-47 6l6 2M10 4l28 -6M16 11l17 -4','none','#a25a41',2);
    const castaway=at(590,428,anim('wave',shadow(0,20,95,12)+
      (s.nest<2?at(0,-8,bottle,1.15,-21)+glint(45,-50,s.nest===1?1.45:.88):at(0,-10,boat,1,-3))+
      path('M-86 13Q-46 9 -16 17T68 13','none','#fff7b8',4)+path('M-75 26Q-24 33 37 25','none','#63c1c5',3)));
    const little=s.nest<2?'':anim('chick',s.nest===2?at(580,402,anim('breathe',chick),.85):at(282,265,anim('hop',chick),.93));
    const thought=s.nest!==1?'':at(344,168,anim('float',dot(-82,31,5,cream,2)+dot(-69,24,9,cream,2)+
      path('M-57 12Q-83 -14 -45 -26Q-26 -56 1 -40Q45 -54 54 -22Q83 -15 68 9Q69 32 37 31Q16 53 -7 36Q-50 49 -57 12Z',cream)+at(-8,-1,bottle,.72,-19)));
    const lighthouse=at(1023,265,shadow(0,15,89,14)+path('M-84 13L-67 -8L-46 -10L-34 -29L-4 -41L23 -25L43 -27L82 4L92 15Z','#535372')+
      path('M-33 -21L-18 -113H16L35 -21Z',cream)+path('M-26 -56L-20 -90L23 -78L28 -43Z',cherry)+
      box(-10,-47,20,26,dark,9)+at(0,-73,seal,1.04)+box(-30,-114,60,14,dark)+box(-19,-145,38,30,s.beacon?cream:brass)+
      path('M-28 -145L0 -170L28 -145Z',cherry)+dot(0,-171,6,brass)+path('M-10 -143V-117M11 -143V-117','none',ink,2)+
      (s.beacon?dot(0,-130,63,paint('glow'),0)+glint(1,-130,1.7)+at(-46,-3,anim('hop',
      path('M-17 0L-34 -20M17 0L34 -20','none',ink,6)+rep(2,i=>at(i?37:-37,-24,path('M0 -12L-6 0L-13 -8Q-15 16 0 14Q17 9 0 -12Z',cherry)))+
      oval(0,0,27,15,cherry)+eyes(-2,-13,.84)+path('M-5 5Q0 12 7 5'))):glint(-17,-137,1.04)),.79);
    const yacht=at(511,297,shadow(0,33,230,26)+path('M-221 -28L234 -52Q198 13 122 26H-162L-210 6Z',cream)+
      path('M-208 -1Q42 12 209 -23Q173 24 122 34H-156Z',dark)+path('M-220 -17Q102 -7 226 -37','none',red,6)+
      path('M-147 -30L-126 -99H58L110 -46Z',silver)+path('M-117 -85H-69L-68 -50H-126ZM-58 -85H-11V-53H-58ZM1 -85H51L79 -57H0Z',paint('chalk'))+
      path('M-208 -27V-58L-149 -64M94 -45V-68L205 -80V-50M145 -75v25','none',ink,3)+
      box(-151,-110,223,16,cream)+path('M-64 -112L-44 -154L-13 -108M-45 -153V-193M-90 -169H0','none',ink,5)+
      path('M-45 -185L4 -178L-45 -162Z',red)+rep(4,i=>dot(-155+i*37,-9-i,9,blue,2))+txt(57,19,'MV-204',22,cream)+
      at(25,-101,box(-25,-26,39,17,brass)+path('M7 -30L42 -42V4L7 -7Z',brass)+oval(41,-19,8,22,ink)+
        (s.gag?anim('twinkle',path('M61 -43Q90 -24 61 1M75 -53Q115 -24 75 12','none',cream,7)):'')));
    const gull=at(186,235,anim(s.extra?'hop':'breathe',path('M-9 23L-8 45L-23 48M15 21L12 45L29 49','none','#df8538',7)+
      path('M51 -22Q41 43 -15 35L-91 -8L-37 -1Q-19 -6 -18 -45Q-20 -83 19 -83Q58 -83 51 -22Z',cream)+
      path('M-6 -2Q-28 -18 -74 -4L-27 19Q-14 26 -6 -2Z',silver)+eyes(30,-54,1.22)+
      path(s.extra?'M37 -40L88 -33L33 -8Z':'M37 -40L80 -25L33 -21Z',brass)+
      path('M-18 -35Q13 -13 51 -32L48 -22Q6 -7 -18 -25Z',cherry)+path('M-17 -31L-58 -25L-46 -36L-63 -50L-12 -40Z',cherry)+
      path('M-29 0L-42 0M-22 6L-34 8','none','#5e657b',2)+
      path('M-3 -24L-24 15M27 -18L4 24','none','#664032',5)+at(-11,12,box(-27,-16,54,34,wood,6,2.5)+
      path('M-26 -15L-4 4L26 -15Z',cream,ink,2)+at(0,1,seal,.55),1,12)+glint(11,0,.65)));
    const cap=path('M-47 2Q-86 -36 -31 -38Q21 -67 54 -32Q77 -14 44 0L41 17H-46Z',cream)+
      path('M-47 1Q-4 -12 45 -2L47 11Q-13 2 -47 17Z',dark)+path('M-23 11Q10 2 45 10L73 18Q46 33 -23 11Z',dark)+dot(1,-18,13,brass)+
      path('M0 -25v15M-7 -18H7M-8 -13Q0 -7 8 -13','none',ink,2)+glint(7,-27,.6);
    return box(0,0,1100,333,paint('sunset'),0,0)+dot(846,151,140,paint('glow'),0)+dot(846,151,66,'#fff8bb',0)+
      rep(5,i=>at(659+i*46,149+i%3*13,path('M-13 -7Q-3 -9 0 1Q6 -7 14 -8','none','#633e55',3)))+
      path('M0 177Q148 116 249 194T655 209Q791 222 929 174T1110 181V271H0Z','#ac6280','none')+
      at(0,74,skyline(262),.74)+at(697,126,skyline(222),.63)+
      path('M0 254Q192 217 303 258L661 247Q798 217 922 251L1103 224V272H0Z','#4d4d76','none')+
      box(-10,262,1120,287,paint('water'),0,1)+
      rep(20,i=>at(841+20*Math.sin(i*32),266+i*9,anim('wave',oval(0,0,13+Math.sin(i*2)*14+Math.abs(19-i)*2,1.8,'#ffe9978c',0))))+
      path('M0 302H1100M750 285H1017','none','#ffe59c7c',2)+lighthouse+
      (s.beacon?path(s.nest===1?'M1021 160L514 393L639 459Z':'M1020 159L660 119L705 214Z','#fff7a961','none'):'')+
      rep(49,i=>at(i*439%1120,270+(i*127)%272,anim('wave',path('M-23 1Q-5 -4 17 1L44 2','none',i%3?'#ffedbb7d':'#14445e66',i%4+1)),.6+(i%4)*.25))+
      anim('wave',yacht)+path('M-5 300L294 298L517 551H0Z',wood)+rep(5,i=>path('M0 '+(348+i*42)+'h'+(327+i*37),'none','#783736',3))+
      box(74,38,65,304,brass)+box(82,41,18,250,'#ffdd7d',0,0)+box(55,51,1031,54,brass,7)+
      box(62,94,1017,22,dark,2)+rep(29,i=>at(72+i*36,61,path('M0 0h17l-9 23H-9Z','#47333a',ink,1)))+
      rep(4,i=>at(centers[i],105,dot(0,0,11,brass)+screw(0,0)))+
      anim('crane',at(cx,98,box(-36,-20,72,44,cherry,7)+dot(-19,-4,12,dark)+dot(19,-4,12,dark)+
        anim('line',path('M-5 22V'+(hy-110)+'h10V22',silver))+anim('hook',at(0,hy-98,dot(0,-12,13,brass)+
          path('M0 0v11q-3 24 18 19q12 -4 12 -16','none',ink,13)+path('M0 0v11q-3 24 18 19q12 -4 12 -16','none',gold,7)))))+
      anim('cap',at(s.won?344:799,s.won?271:415,anim(s.won?'breathe':'wave',cap),.99,s.hook?17:-9))+
      (s.won?'':path('M726 426Q770 440 809 431T874 431Q812 465 735 448Z','#32929e','none')+path('M736 432Q759 425 789 434T857 427','none','#ffe491',5))+
      gull+thought+castaway+little+box(21,288,375,200,dark,23)+box(14,280,368,198,mint,21)+plaque(145,323,173,'SLIP  12',gold)+
      rep(2,i=>at(109+i*89,409,dot(0,4,39,ink)+dot(0,-1,38,brass)+path('M-20 0L2 -18V-8H21V8H2V18Z',ink),1,180*i))+
      at(318,407,dot(0,0,59,dark)+dot(0,0,51,cherry)+at(0,0,box(-9,-45,18,90,brass)+dot(0,0,17,brass)+dot(0,-39,18,silver),1,s.depth?124:24))+
      rep(2,i=>at(45+i*312,298,screw(0,0)+screw(0,165)))+path('M0 518Q278 482 527 522Q769 551 1115 486V550H0Z','#241b3a4a','none')+
      path('M-21 492Q208 572 395 514T737 525Q966 604 1100 444','none',ink,19)+
      path('M-21 492Q208 572 395 514T737 525Q966 604 1100 444','none','#bc7c4f',13)+
      '<path d="M-21 492Q208 572 395 514T737 525Q966 604 1100 444" stroke="#ffe0a0" fill="none" stroke-width="10" stroke-dasharray="4 9"/>'+
      at(1084,498,box(-39,-98,77,158,wood,3)+oval(0,-98,38,12,brass)+rep(4,i=>box(-46,-78+i*14,94,13,brass,6,2)))+
      plaque(888,503,261,'MARINA VISTA')+glint(815,384,.9)+glint(960,321);
  }
  const food=['Tomato','Pickle','Swiss cheese','Lettuce'];
  function topping(i){
    switch(+i){
      case 0:return oval(0,8,69,22,'#b9223e')+oval(0,0,69,22,cherry)+oval(0,0,44,13,'#ff9b67',2,'#b53434')+
        rep(8,j=>oval(36*Math.cos(j*Math.PI/4),9*Math.sin(j*Math.PI/4),4,2,cream,0));
      case 1:return rep(3,j=>at(-49+49*j,j===1?5:0,oval(0,4,33,15,'#356337')+oval(0,-3,32,15,'#a3cb4a')+oval(0,-3,25,11,'#e0e064',1,'#487840')+
        rep(5,n=>oval(n*8-16,n%2?1:-6,3,2,cream,0)),1,j%2?-8:12));
      case 2:return path('M-88 -7L25 -29L87 9L-30 32Z',brass)+oval(-1,1,13,6,'#d99332',1)+oval(43,10,9,5,'#d99332',1)+oval(-35,14,8,5,'#d99332',1);
      default:return path('M-84 2Q-107 -20 -48 -18Q-24 -48 18 -23Q44 -31 47 -19Q111 -20 80 12Q52 31 27 17Q5 47 -29 20Q-56 35 -63 15Z','#71b84d')+
        path('M-72 2Q-35 9 44 -6M-12 3L-33 -14M28 -1L47 9','none','#c8ec74',5);
    }
  }
  function counter(s,hit){
    hit('ticket','Read Carl’s ticket',323,94,219,196);
    hit('plate','Take off the top layer',406,310,285,188);
    hit('bell','Ring for service',787,352,204,138);
    hit('extra','Look under the lid',809,150,191,141);
    hit('gag','Shoo the fly',620,99,140,144);
    const bins=rep(4,i=>{
      const x=145+i%2*163,y=324+Math.floor(i/2)*121;
      hit('food'+i,food[i],x-79,y-51,158,113);
      return at(x,y,shadow(0,56,80,14)+box(-77,-33,154,90,dark,13)+box(-77,-43,154,83,silver,14)+
        box(-66,-33,132,51,'#563d48',8)+at(0,-11,topping(i),.72)+box(-64,23,128,34,cream,5,2)+txt(0,46,food[i],16));
    });
    const bell=at(887,439,shadow(0,29,112,22)+oval(0,14,105,27,dark)+oval(0,3,103,23,silver)+
      path('M-84 0A84 83 0 0 1 84 0Q0 35 -84 0Z',brass)+path('M-66 -20Q-51 -57 -23 -60','none',cream,7)+
      box(-9,-98,18,19,silver)+oval(0,-98,25,9,cherry)+glint(-54,-51)+txt(1,6,'DING',20));
    const ticket=at(430,187,box(-101,-99,207,210,'#4a243645',3,0)+path('M-104 -105H103V96L89 88L75 96L61 87L47 96L33 87L19 96L5 87L-9 96L-23 87L-37 96L-51 88L-65 96L-79 88L-104 96Z','#ffd2b4')+
      txt(0,-61,'CARL’S USUAL',20)+path('M-81 -50H81','none','#a34949',2)+
      (s.ticket?rep(4,i=>txt(0,-23+i*31,(i+1)+'. '+food[order[i]],20)):
        path('M-90 67L81 67V-39L-88 -39Z','#f89581')+txt(0,16,'PULL',31)+path('M0 28V51M-10 41L0 51L10 41','none',ink,5))+pin(0,-95),1,-4);
    const plate=at(553,443,shadow(0,20,150,38)+oval(0,8,140,46,'#91c0c1')+oval(0,1,140,46,cream)+oval(0,1,113,34,'none',4,teal)+
      (s.won?rep(9,i=>oval(i*71%142-68,(i*17)%25-10,4,2,wood,1))+at(0,-11,gift('seniors'),1.7):
       path('M-85 -25Q-110 24 0 24Q106 24 85 -25Z',wood)+oval(0,-22,87,28,'#ffdc91')+
       [...s.stack].map((v,i)=>anim('layer'+i,at(0,-38-i*26,topping(v),1,i%2?6:-5))).join('')));
    return box(0,0,1100,540,paint('tile'),0,0)+rep(16,i=>path('M'+(i*78)+' 0v310','none','#49889566',3))+
      rep(5,i=>path('M0 '+(i*68)+'h1100','none','#49889566',3))+box(0,0,1100,85,wood)+box(0,73,1100,30,dark)+
      rep(13,i=>at(85*i,4,path('M0 0H85V45C85 92 0 92 0 45Z',i%2?cream:cherry,ink,2)))+
      box(51,120,234,140,paint('chalk'),8,8,'#684839')+txt(168,158,'SUNNY DAYS',24,cream)+txt(166,190,'Lunch Counter',21,gold)+
      path('M81 214Q130 204 249 207','none',cream,2)+rep(3,i=>at(143+26*i,230,glyph(2),.33))+
      ticket+at(693,s.gag?121:202,anim('float',oval(-12,-14,13,26,'#eef6ed99')+oval(12,-14,13,26,'#eef6ed99')+oval(0,1,25,15,dark)+eyes(12,-4,1.1)),1,s.gag?-80:6)+
      box(780,270,320,21,wood)+at(906,254,oval(0,0,106,19,silver)+oval(0,-21,58,36,cherry)+path('M0 -45l-21 -12l18 -3l9 -15l1 14l26 6Z',mint)+
        eyes(3,-29,1.35)+at(0,s.extra?-82:0,path('M-103 -3Q-95 -91 0 -95Q98 -90 103 -3Q0 28 -103 -3Z',silver)+
          oval(0,-99,21,11,wood)+path('M-70 -45Q-41 -82 -12 -76','none',cream,7)+glint(-60,-53),1,s.extra?15:0))+
      countertop(316)+path('M347 311L729 312L821 550H301Z','#fbdc9c')+
      rep(6,i=>path('M335 '+(345+i*35)+'h420','none','#dc593044',16))+
      rep(6,i=>path('M'+(364+71*i)+' 317l'+(-51+22*i)+' 222','none','#dc593044',17))+bins+plate+bell;
  }
  function tower(s,hit){
    const aligned=s.mirror===1&&s.prism===2;
    hit('moon',s.beam?'Close the shutter':'Open the moon shutter',97,78,187,194);
    hit('mirror','Turn left mirror',355,283,174,173);
    hit('prism','Turn top mirror',564,65,163,161);
    hit('lens','Look into the telescope',749,262,235,207);
    hit('extra','Wake the bat',865,71,170,147);
    hit('gag','Knock on the tiny door',121,344,117,153);
    function wheel(x,y,angle){
      return at(x,y,shadow(0,12,77,79)+dot(0,0,80,dark)+dot(0,0,70,brass)+dot(0,0,57,paint('chalk'))+
        rep(4,i=>at(0,0,screw(0,-64),1,i*90))+
        at(0,0,box(-53,-10,106,24,silver,8)+box(-46,-9,90,9,'#c1ffff',4,1)+
          path('M-15 -17L0 -42L15 -17Z',gold)+path('M-22 -2l13 -5M-9 -2l13 -5','none',cream,4),1,angle)+glint(-51,-49,.6));
    }
    const ray=(d)=>path(d,'none','#77fffc60',28)+path(d,'none','#96faff',12)+path(d,'none',cream,5);
    const a=['L246 557','L643 143','L597 553','L324 -38'][s.mirror];
    const b=['L419 -100','L819 -60','L836 337','L366 136'][s.prism];
    const beam=s.beam?ray('M184 163L442 365'+a)+(s.mirror===1?ray('M643 143'+b):''):'';
    const moon=at(182,164,dot(0,0,136,paint('glow'),0)+dot(0,0,88,brass)+dot(0,0,76,cream)+
      dot(24,-26,21,'#efd089',0)+dot(-18,39,12,'#f1c56e',0)+dot(-37,-21,17,'#eecd8b',0)+
      (!s.beam?dot(0,0,76,dark)+rep(5,i=>at(0,0,path('M0 0L-58 -47Q-21 -93 25 -70Z',silver),1,i*72))+
       dot(0,0,37,cherry)+path('M0 -21v23M-12 -9A18 18 0 1 0 12 -9','none',cream,6):s.won?eyes(-4,-1,2)+path('M-15 30q27 23 40 -3','none',ink,5):''));
    const scope=at(839,337,path('M-3 34L-75 167H-41L1 65L61 167H101L10 31Z',wood)+
      at(0,0,box(-47,-27,190,65,mint,13)+box(113,-16,50,41,brass)+box(144,-25,29,59,dark)+
        box(-35,-50,115,103,dark,9)+box(-40,-57,28,114,brass)+
        oval(-34,-1,23,54,aligned&&s.beam?'#d8ffff':'#65bde9')+oval(-38,-9,7,32,cream,0)+
        path('M4 -50V48M51 -50V48','none',gold,8)+path('M-11 -31h73','none','#ededff7f',6),1,34)+
      dot(13,37,22,brass)+screw(13,37)+(aligned&&s.beam?dot(-22,-15,94,paint('glow'),0)+glint(-22,-10,2):''));
    const bat=at(943,145,anim(s.extra?'float':'sway',
      path('M0 7Q-49 -55 -100 -7Q-79 -11 -65 22Q-40 4 -24 42L0 31L31 40Q34 13 67 18Q68 -7 100 -8Q55 -52 0 7Z','#4c3368')+
      path('M-29 -31L-11 -19L14 -18L28 -35L24 16Q0 54 -22 21Z',dark)+eyes(1,0,1.25)+path('M-12 15L-9 26L-6 15M6 15L9 26L13 15',cream)),.94,s.extra?5:180);
    return box(-4,0,1110,540,paint('night'),0,0)+rep(85,i=>dot((i*199)%1100,(i*i*17)%322,1+i%3*.42,cream,0))+
      rep(10,i=>glint((i*631)%1100,(i*79)%289,.5+i%4*.21))+skyline(436,true)+
      path('M0 461L1100 399V557H0Z',dark)+rep(8,i=>path('M'+(i*204-240)+' 540L'+(i*123)+' '+(461-i*6),'none','#27243b',4))+
      box(0,437,1095,13,dark)+path('M1088 -15V524M8 516V-12M1088 17Q922 131 738 -18','none',ink,15)+path('M1088 -15V524M8 516V-12M1088 17Q922 131 738 -18','none','#855170',6)+
      box(135,166,99,331,dark)+box(397,361,92,142,dark)+box(630,156,26,301,dark)+box(614,343,59,111,brass)+
      rep(3,i=>box(603,354+32*i,82,12,wood))+
      at(185,422,box(-55,-60,104,135,wood,22)+box(-44,-51,82,117,s.gag?cream:'#783547',18)+
      (s.gag?cat(-4,8,.7):txt(-3,7,'PH',26,gold)+dot(19,27,7,brass)))+
      beam+moon+wheel(442,365,s.mirror*90-45)+wheel(643,143,s.prism*90-45)+scope+bat+
      (s.won?at(731,247,anim('float',gift('finale')),1.25):'');
  }
  function gift(key){
    switch(key){
      case 'hq': return box(-33,-38,65,76,cream)+cat(0,-3,.49)+txt(0,30,'№ 1',12);
      case 'daycare': return at(0,0,box(-13,-43,26,86,brass,7)+rep(3,i=>box(-13,-30+i*25,26,11,[red,teal,blue][i],0,2))+txt(30,-9,'♪',27,cream),1,27);
      case 'charity': return dot(0,0,36,brass)+dot(0,0,29,teal)+path('M0 -15V20M-12 -7H12M-19 6Q0 32 19 6','none',cream,5)+dot(0,-16,5,cream,1);
      case 'seniors': return at(0,0,path('M-14 -22Q-21 -50 6 -40Q23 -34 22 8Q17 46 -8 41Q-25 33 -14 17Q-8 -2 -14 -22Z',brass)+rep(5,i=>dot(i%2*11-4,i*12-25,2,'#b36425',0)),1,47);
      case 'finale': return path('M23 -37A42 42 0 1 0 32 27Q-24 23 23 -37Z',brass)+glint(7,0);
    }
  }

  const sets={hq:archive,daycare:music,charity:marina,seniors:counter,finale:tower};
  function paintRoom(key,s){
    const controls=[];
    function hit(id,label,x,y,w,h){
      controls.push({id,label,x,y,w,h});
    }
    const art=sets[key](s,hit);
    const svg='<svg class="ex-set" viewBox="0 0 1100 540" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+defs()+art+'</svg>';
    return {svg,controls};
  }
  if(typeof module!=='undefined'&&module.exports){
    module.exports={normalize,keys,paintRoom,act,clue,goals};
    return;
  }
  let key=null,backTo=null,overlay,door,move=null;
  const el=id=>document.getElementById(id);
  const completed=()=>keys.filter(k=>state.excursions?.[k]?.won);
  function render(){
    const current=WalkScene.sceneKey();
    if(!keys.includes(current)){door?.remove();door=null;return;}
    if(!door){
      door=document.createElement('button');
      door.id='excursionDoor';door.type='button';
      door.addEventListener('click',e=>{
        e.stopPropagation();
        if(getActiveDialog()||CaseCinema.active||WalkScene.busy||!el('caseTransition').classList.contains('hidden'))return;
        open(WalkScene.sceneKey());
      });
      el('sceneWorld').append(door);
    }
    const [label,x,y]=doors[current],won=completed().includes(current);
    door.dataset.excursion=current;
    door.style.left=x+'%';door.style.top=y+'%';
    door.classList.toggle('ex-won',won);
    door.setAttribute('aria-label','Explore '+label+(won?', souvenir collected':''));
    door.innerHTML='<svg aria-hidden="true" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="'+(won?'M4 14l6 6L23 7':'M5 25V4H20V8M20 21V25H5M11 15H25M21 11L25 15L21 19')+'"/></svg><span>'+label+'</span>';
  }
  function setup(){
    overlay=document.createElement('section');
    overlay.id='excursionOverlay';overlay.className='hidden';overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','exPlace');
    overlay.innerHTML=`<div class="ex-room">
      <div class="ex-board">
        <div id="exArt"></div>
        <button type="button" id="excursionBack" aria-keyshortcuts="Escape">‹ Back</button>
        <h2 id="exPlace"></h2>
        <div id="exObjects"></div>
        <div id="exLabel" aria-hidden="true"></div>
      </div>
      <div class="ex-script">
        <img id="exFace" alt=""/>
        <div class="ex-caption" role="status"><strong id="exSpeaker"></strong><p id="exLine"></p></div>
        <div id="exPrize"></div>
        <button id="exHint" type="button" aria-keyshortcuts="H">Hint</button>
      </div>
    </div>`;
    document.body.append(overlay);
    el('excursionBack').onclick=close;
    el('exHint').onclick=hint;
    const controls=el('exObjects');
    controls.addEventListener('click',event=>{
      const b=event.target.closest('button');
      if(!b)return;
      const s=state.excursions[key],won=s.won;
      const id=b.dataset.ex, before={...s};
      const [line,sound]=act(key,s,id);
      if(id.startsWith('bar'))playSfx(id);
      if(!id.startsWith('bar')||s.won&&!won)playSfx(sound);
      saveGame();
      const payoff=s.won&&!won;
      say(line,payoff?'nick':move==='nick'?'david':'nick');
      refresh(id,payoff);
      animateProps(id,before,s,payoff);
      if(payoff)render();
    });
    function label(event){
      const b=event.target.closest('[data-ex]');
      if(!b)return;
      const text=el('exLabel');
      text.textContent=b.getAttribute('aria-label');
      const x=parseFloat(b.style.left)+parseFloat(b.style.width)/2;
      const y=parseFloat(b.style.top);
      text.style.left=Math.max(12,Math.min(88,x))+'%';
      text.style.top=(y<14&&x>77?y+parseFloat(b.style.height)+7:Math.max(11,y))+'%';
      text.classList.add('ex-show');
    }
    controls.addEventListener('pointerover',label);
    controls.addEventListener('focusin',label);
    controls.addEventListener('pointerout',hideLabel);
    controls.addEventListener('focusout',hideLabel);
  }
  function hideLabel(){el('exLabel').classList.remove('ex-show');}
  function say(line,who){
    move=who;
    el('exSpeaker').textContent=who==='nick'?'Nick':'David';
    el('exFace').src=who==='nick'?ASSETS.nik:ASSETS.david;
    el('exLine').textContent=line;
    window.CastAudio?.say(el('exSpeaker').textContent,line);
  }
  function hint(){
    if(state.detective)return;
    const s=state.excursions[key];
    say(clue(key,s),'david');
    playSfx('hint');
    el('exObjects').classList.toggle('ex-seek');
  }
  function animateProps(id,before,s,payoff){
    if(reducedMotion.matches)return;
    function tween(part,steps,duration){
      el('exArt').querySelector('.ex-'+part)?.animate(steps.map(transform=>({transform})),{duration,easing:'cubic-bezier(.27,.09,.19,1)'});
    }
    if(key==='charity'){
      if(id==='beacon'&&s.beacon&&s.nest===1){
        el('exArt').querySelectorAll('.ex-seal').forEach((seal,i)=>{
          seal.animate([{scale:'1'},{scale:'1.28'},{scale:'1'}],{duration:520,delay:i*135,easing:'ease-in-out'});
        });
      }
      if(before.nest===2&&s.nest===3)tween('chick',['translate(298px,137px)','translate(237px,-8px)','translate(144px,-56px)','translate(62px,-48px)','translate(0,0)'],880);
      if(before.crane!==s.crane)tween('crane',['translateX('+171*(before.crane-s.crane)+'px)','translateX(0)'],310);
      if(before.depth!==s.depth){
        const shift=(before.depth-s.depth)*221;
        tween('hook',['translateY('+shift+'px)','translateY(0)'],340);
        tween('line',['scaleY('+(s.depth?54/275:275/54)+')','scaleY(1)'],340);
        if(payoff)tween('cap',['translate(455px,144px)','translate(455px,-77px)','translate(130px,-137px)','translate(0,0)'],860);
      }
    }
    if(id.startsWith('bar'))tween(id,['translateY(0)','translateY(9px)','translateY(-4px)','translateY(0)'],230);
    if(id.startsWith('food')&&before.stack!==s.stack)tween('layer'+before.stack.length,['translate(-265px,0)','translate(-78px,-93px)','translateY(0)','translateY(-5px)','translateY(0)'],360);
  }
  function refresh(action,payoff){
    const s=state.excursions[key],{svg,controls}=paintRoom(key,s);
    el('exArt').innerHTML=svg;
    const objs=el('exObjects');
    // Keep the same native buttons across turns for keyboard and pad focus.
    controls.forEach(({id,label,x,y,w,h})=>{
      let b=objs.querySelector('[data-ex="'+id+'"]');
      if(!b){b=document.createElement('button');b.type='button';b.dataset.ex=id;objs.append(b);}
      b.setAttribute('aria-label',label);
      b.style.cssText='left:'+x/11+'%;top:'+y/5.4+'%;width:'+w/11+'%;height:'+h/5.4+'%';
      if(id===action&&b.matches(':hover,:focus-visible'))b.dispatchEvent(new Event('focusin',{bubbles:true}));
      if(id===action&&!reducedMotion.matches){
        b.animate([{boxShadow:'inset 0 0 1.2em #ffe680ee'},{boxShadow:'inset 0 0 .1em #ffe68000'}],{duration:390});
      }
    });
    if(s.won){
      const prize=el('exPrize');
      prize.hidden=false;
      prize.innerHTML='<svg viewBox="-49 -49 98 98" aria-hidden="true" stroke-linejoin="round">'+gift(key)+'</svg><span>'+souvenirs[key]+'</span>';
      if(payoff)prize.classList.add('ex-new');
    }
  }
  function open(k){
    if(!keys.includes(k)||key||state.phase==='title')return false;
    if(k!=='hq'&&k!==WalkScene.sceneKey()&&!state.completedCases.has(k)&&state.phase!=='complete'&&!state.finished)return false;
    if(!overlay)setup();
    backTo=document.activeElement;
    WalkScene.cancel();
    key=k;
    state.excursions=normalize({...state.excursions,[k]:state.excursions?.[k]||{}});
    const s=state.excursions[k];
    overlay.classList.remove('hidden');overlay.dataset.room=k;
    el('exObjects').classList.remove('ex-seek');el('exObjects').replaceChildren();
    el('exPlace').textContent=names[k];
    el('exPrize').hidden=true;el('exPrize').classList.remove('ex-new');
    el('exHint').hidden=!!state.detective;
    say(s.won?'Your souvenir is safe. There’s always more to poke around in here.':goals[k],'david');
    refresh();
    hideLabel();
    el('excursionBack').focus({preventScroll:true});
    saveGame();
    playSfx('page');
    return true;
  }
  function close(){
    if(!key)return;
    const old=key;
    window.CastAudio?.stop();
    key=null;
    overlay.classList.add('hidden');
    el('exArt').replaceChildren();el('exObjects').replaceChildren();
    saveGame();
    playSfx('page');
    if(backTo?.isConnected)backTo.focus({preventScroll:true});
    document.dispatchEvent(new CustomEvent('excursionclose',{detail:old}));
  }
  window.addEventListener('keydown',event=>{
    if(!key||event.ctrlKey||event.metaKey||event.altKey)return;
    event.stopImmediatePropagation();
    const code=event.key;
    if(code==='Escape'){event.preventDefault();close();return;}
    if(code.toLowerCase()==='h'){event.preventDefault();hint();return;}
    if(code==='Tab'||code.startsWith('Arrow')){
      event.preventDefault();
      const buttons=[...overlay.querySelectorAll('button:not([hidden])')];
      const i=buttons.indexOf(document.activeElement);
      const step=event.shiftKey||code==='ArrowLeft'||code==='ArrowUp'?-1:1;
      buttons[(i+step+buttons.length)%buttons.length].focus({preventScroll:true});
    }
  },true);
  window.Excursions={normalize,render,open,close,completed,names,souvenirs,get active(){return Boolean(key);}};
})();
