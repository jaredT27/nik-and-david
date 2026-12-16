/* Moon Tide Harbor. The map and its native buttons share the same 1200 × 620
   drawing. Wire owns access, navigation and trophies. The little things that
   move on the waterfront are local to this visit. */
window.CityMap = (() => {
  'use strict';
  const ink='#13132c', paper='#fff3b0', rim='#fcad4f';
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const p=(d,fill='none',stroke=ink,width=3)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const l=(d,c=ink,w=3)=>p(d,'none',c,w);
  const e=(x,y,rx,ry,c,w=0,st=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${st}" stroke-width="${w}"/>`;
  const d=(x,y,r,c,w=0,st=ink)=>e(x,y,r,r,c,w,st);
  const r=(x,y,w,h,c,k=2,b=3,s=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${k}" fill="${c}" stroke="${s}" stroke-width="${b}"/>`;
  const at=(x,y,art,k=1,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${art}</g>`;
  const g=(cls,art)=>`<g class="cm-${cls}">${art}</g>`;
  const text=(x,y,t,size,c=paper)=>`<text x="${x}" y="${y}" font-weight="900" text-anchor="middle" font-size="${size}" fill="${c}">${t}</text>`;
  const color=id=>'url(#cm-'+id+')';
  const ramp=(name,...colors)=>`<linearGradient id="cm-${name}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const halo=(name,c)=>`<radialGradient id="cm-${name}"><stop stop-color="${c}" stop-opacity=".92"/><stop offset=".43" stop-color="${c}" stop-opacity=".27"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const gold=color('gold'), lamp=color('lamp'), mint=color('mint'), sea=color('sea'), brick=color('brick'), light=color('light'), ice=color('ice');
  function defs(){
    return '<defs>'+ramp('sky','#081333','#211958','#544889','#dd8593','#ffbb72')+
      ramp('sea','#ec999d','#496eab','#2987a7','#20538e','#152a60')+
      ramp('gold','#fff8aa','#ffb64f','#cf5b37')+ramp('lamp','#fffdeb','#ffe773','#ff952e')+
      ramp('mint','#4bbea6','#197d81','#153c61')+ramp('hills','#438980','#135065','#1e2556')+
      ramp('brick','#ff9872','#d44352','#702954')+ramp('cloud','#343768','#7b6cb4','#ec9cac')+
      ramp('stone','#c58c9b','#705788','#32315f')+ramp('road','#ffc78c','#ba8887','#736497')+
      ramp('rose','#ff9bb6','#ef596a','#ac375d')+ramp('tower','#8661a7','#4e428d','#242358')+
      ramp('wood','#a96438','#5e3345','#45233c')+ramp('green','#50a872','#266963','#143145')+
      ramp('pine','#2d9a88','#156775','#1b3151')+ramp('night','#192d50','#101a39','#080f28')+
      ramp('cream','#ffedbc','#edaa85','#b66372')+ramp('moon','#ffffdf','#fff7b5','#ffc070')+
      halo('light','#ffb534')+halo('ice','#77e0ff')+halo('shine','#ffedad')+halo('sunset','#ff8573')+'</defs>';
  }
  const glimmer=(x,y,k=1)=>at(x,y,g('spark',p('M0 -11Q1 -1 9 0Q1 1 0 11Q-1 1 -9 0Q-1 -1 0 -11Z','#fff9cf','none')),k);
  function cloud(x,y,k){
    return at(x,y,g('drift',p('M-138 8Q-135 -1 -86 -5Q-80 -28 -48 -17C-38 -45 9 -63 30 -24Q66 -34 66 -11Q112 -11 141 7Q50 6 5 13Q-114 20 -138 8Z',color('cloud'),'none')+
      l('M-105 12Q-45 16 93 6M67 15L135 13','#ffb8ae80',2)),k);
  }
  function sky(){
    const moon=at(393,99,d(0,0,175,color('shine'))+d(0,0,104,color('shine'))+
      d(0,0,66,color('moon'),3,'#fff5b1')+d(-26,-29,10,'#facc8055')+d(-40,0,5,'#eabe8150')+d(36,17,16,'#ebbd6a42')+
      d(23,36,6,'#fbcd925a')+d(-28,28,13,'#f7b74c40')+
      g('face',l('M-35 -9Q-29 -24 -20 -10M13 -9Q22 -22 30 -10M-13 6Q-1 30 15 4','#8b5657',5)+
        e(-34,6,9,5,'#fe8e7466')+e(28,6,9,5,'#fe8e7466')));
    const skyline=repeat(56,i=>{
      const h=11+(i*37%54);
      return at(21*i-4,251,r(0,-h,27,h,i%2?'#46467d':'#35396a',0,0)+r(3,-h-5,9,9,'#49457a',0,0)+
        repeat(5,j=>r(4+j%2*9,-h+4+9*(j>>1),4,4,(j+i)%3?'#ffda8eab':'#828ace',1,0)));
    });
    return r(-1,-1,1202,286,color('sky'),0,0)+e(627,229,310,115,color('sunset'))+
      repeat(136,i=>d((i*653)%1200,(i*i*73)%173,.4+i%5*.28,i%3?'#fff3c8ad':'#a1ceff'))+
      repeat(21,i=>glimmer(i*179%1175+20,12+i*71%130,.35+i%4*.17))+
      g('comet',p('M516 79L647 22L521 83Z','#fff1ba70','none')+glimmer(517,82,.8))+
      cloud(139,78,.94)+cloud(840,77,.84)+cloud(633,133,.51)+moon+cloud(301,151,.77)+cloud(1144,146,.92)+
      p('M0 199Q114 143 223 206Q311 144 412 200Q505 132 613 206Q683 171 741 199Q799 125 913 178Q1019 128 1200 210V249H0Z','#594a85','none')+
      p('M0 212L157 164L284 219L416 200L514 224L639 192L696 211L771 176L822 202L912 154L1200 219V258H0Z','#403f75','none')+
      skyline+repeat(5,i=>at(495+i*24,101+10*Math.sin(i),l('M-9 -5Q0 -6 0 2Q2 -5 10 -6','#2f275a',2),.65+.3*(i%2)))+
      r(-1,243,1202,390,sea,0,0)+
      repeat(8,i=>at(353+i*66,249,repeat(6,j=>e(j%2*8,2+j*7,5+j*.65,1.6,'#ffdd9575'))))+
      repeat(109,i=>at(222+i*179%795,244+i*159%374,g('wave',l('M-15 0Q-2 -2 15 0',i%3?'#9dd6f48a':'#102f7091',1+i%2)),.45+(i%6)*.12))+
      repeat(36,i=>e(680+Math.sin(i*27)*57,257+i*9,3+(i*31)%22,1.65,'#fdd39b85'));
  }
  function pine(x,y,k=1,dark=false){
    return at(x,y,p('M-6 0L-2 -85L4 -85L7 2Z','#482b45',ink,2)+
      p('M0 -137Q-6 -109 -23 -91L-10 -94Q-17 -72 -36 -57L-19 -61Q-30 -35 -49 -24Q-16 -18 0 -24Q21 -15 48 -23Q31 -38 19 -57L35 -54Q16 -75 12 -94L26 -88Q8 -110 0 -137Z',dark?'#112547':color('pine'),dark?'#112547':'#162046',2)+
      (dark?'':p('M-2 -121L-7 -87L-15 -84L-4 -90L-9 -63L-23 -57L-6 -66L-12 -41L-36 -28Q-26 -34 -19 -57L-32 -57Q-13 -73 -9 -95L-20 -93Z','#62b8986e','none')),k);
  }
  function bush(x,y,k=1){
    return at(x,y,p('M-41 6C-52 -13 -35 -26 -22 -21Q-11 -52 11 -32Q33 -40 32 -16Q49 -13 43 6Q10 14 -41 6Z',color('green'),'#172448',2)+
      l('M-32 -11Q-28 -21 -17 -15Q-12 -31 1 -29M11 -28Q24 -30 26 -17','#73cd9a85',3),k);
  }
  function garden(x,y,k){
    return at(x,y,bush(0,0,1)+repeat(6,i=>at(i*12-30,-(7+i*13%20),
      l('M0 4l3 13','#296255',2)+d(0,0,i%3+3,i%2?'#ff9585':'#fff394',1,'#64354e')+d(-1,-1,1.5,'#fff7bd'))),k);
  }
  function streetlamp(x,y,k=1){
    return at(x,y,e(0,0,26,7,'#19224088')+e(0,1,55,19,light)+
      p('M-7 0L-3 -10L-2 -54L2 -54L3 -10L7 0Z','#784454',ink,2)+d(0,-52,42,light)+
      p('M-7 -45L-11 -63H11L7 -45Z',lamp,ink,2)+l('M0 -62V-46',ink,1.5)+
      p('M-15 -63L0 -75L15 -63Z','#432946',ink,2)+d(0,-75,3,rim,1.5)+
      g('lit',d(0,-55,28,light)+d(0,-55,8,color('shine'))),k);
  }
  function ribbon(path,width){
    return l(path,'#172548',width+10)+l(path,'#73527a',width+6)+l(path,color('road'),width)+
      `<path d="${path}" fill="none" stroke="#f9c89780" stroke-width="2" stroke-dasharray="7 12"/>`;
  }
  function country(){
    const left='M-20 164Q158 123 312 220Q507 193 491 268Q489 306 385 319Q318 335 404 380Q482 403 471 459Q446 523 502 567Q527 584 536 645H-30Z';
    const right='M1228 123Q1100 153 1078 151Q953 123 866 206Q757 192 753 248Q741 283 849 306Q933 318 895 347Q764 350 786 409Q804 455 872 464Q913 477 824 514Q719 558 730 639H1212Z';
    const island='M484 333Q509 307 524 299Q537 279 580 283Q652 262 704 303Q736 303 755 349Q697 381 599 369Q484 383 484 333Z';
    function slope(shape){
      return at(0,21,p(shape,color('stone'),'#172345',4))+at(0,8,p(shape,'#354065','#253254',3))+p(shape,color('hills'),'#2a395a',3);
    }
    return slope(left)+slope(right)+
      repeat(14,i=>pine(20+i*33,209+Math.sin(i*7)*20, .32+i%5*.11))+
      repeat(12,i=>pine(818+i*34,207+Math.cos(i*3)*20,.5+i%4*.12))+
      ribbon('M470 642C526 539 221 541 237 453Q242 419 348 417C474 411 426 335 333 333C211 333 171 300 206 247',24)+
      ribbon('M770 632C739 556 1063 566 1095 486Q1120 427 982 421C786 408 827 356 924 331Q1028 301 1010 238',20)+
      ribbon('M340 332Q397 277 508 333',15)+ribbon('M699 335Q807 271 907 330Q921 337 934 326',15)+
      repeat(8,i=>at(378+i*17,314+((i-3)**2)*.58,boxPier(i)))+
      repeat(10,i=>at(722+i*17,310+((i-5)**2)*.56,boxPier(i)))+slope(island)+
      p('M564 344Q595 329 657 359L676 445L595 455Z',color('wood'))+
      repeat(7,i=>at(578+i*3.6,362+14*i,p('M-10 -6L76 -11L79 0L-8 7Z','#b67e6a',ink,2)+d(1,-1,2,ink)+d(70,-4,2,ink)))+
      repeat(3,i=>at(589+i*6,393+i*31,repeat(2,j=>at(j*86,0,r(-6,-25,12,36,color('wood'),2,2)+e(0,-24,7,4,rim,2)))))+
      [[75,292,.86],[346,315,.58],[430,434,.9],[114,531,1.1],[501,587,.69],[517,358,.52],[713,355,.56],[851,414,.74],[1078,267,.77],[1125,517,1.16],[810,566,.96]].map(a=>streetlamp(...a)).join('')+
      [[46,282,1.6],[42,347,1.66],[87,366,.93],[364,276,.64],[76,451,1.26],[138,455,.95],[411,490,.77],[461,542,.67],[780,273,.73],[824,296,.78],[1163,300,1.55],[1096,340,.83],[825,434,.8],[799,516,.65],[1139,507,1.04],[1087,511,.73]].map(a=>pine(...a)).join('')+
      repeat(9,i=>garden(17+25*i,315+12*Math.sin(i),.6+i%2*.2))+
      repeat(8,i=>garden(985+29*i,332+12*Math.cos(i),.57+i%3*.2))+
      garden(467,272,.7)+garden(720,355,.64)+garden(518,350,.67)+garden(108,510,1.24)+garden(412,485,.67)+garden(842,461,.81);
    function boxPier(i){
      return p('M-9 0L-8 -16H8L10 0Z',i%2?'#eda578':'#f6c491',ink,1.5)+r(-3,-24,6,12,'#593a58',1,1.5)+d(0,-24,2.3,paper);
    }
  }
  function pane(x,y,w,h){
    return at(x,y,g('window',r(0,0,w,h,lamp,3,2.8)+l('M'+w/2+' 1V'+h+'M0 '+h*.4+'H'+w,'#532d43',2.2)+
      p('M-2 '+h+'h'+(w+4)+'l-2 4H-2Z','#dd865d',ink,1.5)+e(w/2,h/2,w*1.55,h*1.1,light)));
  }
  function arch(x,y,k=1){
    return at(x,y,p('M-19 0V-37Q-17 -62 0 -62Q17 -62 19 -37V0Z',color('wood'))+
      p('M-14 -33Q-13 -56 0 -55Q13 -56 14 -33Z',lamp,ink,2)+l('M0 -54v21M-13 -46l13 13l12 -12',ink,2)+
      g('ajar',p('M-15 -30H15V0H-15Z','#45294b',ink,2)+d(9,-16,3,gold,1))+
      p('M-19 0H19L25 6H-25Z','#e2a184',ink,2),k);
  }
  function flag(x,y,k=1){
    return at(x,y,l('M0 0V-50',ink,4)+d(0,-51,4,gold,1.7)+
      g('flag',p('M1 -48Q18 -57 41 -46L17 -34L3 -30Z',brick,ink,2)+l('M7 -44L28 -45',paper,2)),k);
  }
  function smoke(x,y){
    return at(x,y,repeat(4,i=>at(2*i+Math.sin(i*2)*6,-i*11,g('smoke',e(0,0,7+i*2,9+i*2,'#fbdcb58c')))));
  }
  function office(){
    const reel=at(-11,-162,d(0,0,33,brick,3)+d(0,0,28,gold,2)+
      g('reel',repeat(5,i=>at(0,0,d(0,-16,6,ink,1),1,72*i)))+d(0,0,5,'#fffbe2',1.6));
    return e(0,0,123,29,'#122044a6')+smoke(-66,-157)+
      p('M-97 -5L-95 -117L47 -127L88 -87L89 -4L60 6H-60Z',color('cream'))+
      p('M45 -127L89 -86L89 -4L55 5Z','#7f4162')+
      p('M-69 -117L-76 -153L-58 -154L-52 -110Z',brick)+r(-84,-161,32,10,brick)+
      p('M-104 -98L-90 -137L62 -150L102 -86L85 -75L-91 -81Z',mint)+
      p('M-59 -94L-15 -155L29 -92Z',gold)+p('M-71 -89L-16 -171L42 -89L25 -87L-15 -146L-54 -83Z',brick)+reel+
      l('M-100 -97L-68 -98M39 -98L90 -94','#b9ffe0',4)+
      pane(-79,-70,26,29)+pane(13,-72,26,31)+at(63,-64,pane(0,0,15,42),1,-2)+arch(-16,4,.92)+
      p('M-46 -89L14 -91L20 -55L-53 -51Z',color('wood'))+text(-16,-64,'HQ',27)+
      g('flag',at(53,-140,l('M0 11L9 -39M-12 -34L26 -24M-10 -20L23 -14','#2e2342',4)+d(9,-40,4,paper)))+
      p('M-101 -35L-51 -35L-44 -24H-109Z',brick)+pane(-91,-24,30,16)+garden(88,0,.59)+garden(-82,-3,.55);
  }
  function school(){
    const wheel=g('reel',repeat(5,i=>at(0,0,p('M0 0Q-16 -28 0 -38L21 -25Q6 -20 0 0Z',[gold,brick,mint,'#ae79ed','#ff9548'][i],ink,2),1,i*72))+d(0,0,6,paper,2));
    return e(0,1,116,25,'#17183688')+flag(-38,-114,.9)+
      p('M-103 -4L-96 -83L-31 -138L21 -82L65 -64L92 -82L91 -3Z',color('cream'))+
      p('M-111 -79L-35 -151L17 -99L73 -98L105 -55L-96 -62Z',brick)+
      p('M-100 -58L-34 -128L20 -61L20 -4L-92 0Z',gold)+
      p('M-111 -65L-37 -146L32 -63L17 -55L-36 -119L-95 -54Z',mint)+
      l('M-93 -91L-37 -145L8 -93','#78d7ba',4)+
      d(-36,-89,17,'#81454e',3)+d(-36,-89,13,lamp,2)+text(-36,-82,'♫',19,'#713154')+
      arch(-34,0,.95)+pane(-82,-46,21,29)+pane(-9,-48,22,31)+pane(34,-41,38,24)+
      p('M27 -62L90 -63L99 -43L20 -42Z',color('rose'))+
      repeat(4,i=>at(32+15*i,-52,p('M0 -9h8l4 17H-3Z',paper,'none')))+
      l('M78 -17L85 -132',ink,5)+at(85,-128,wheel)+
      g('flag',p('M-102 -70Q-17 -35 50 -75','none',ink,2)+
        repeat(7,i=>at(-98+i*21,-65+12*Math.sin(i*.57),p('M0 0L7 12L16 0Z',[brick,mint,paper][i%3],ink,1.2),1,16-4*i)))+
      garden(85,0,.59)+garden(-90,0,.52);
  }
  function beacon(){
    return e(0,7,102,23,'#19204980')+
      p('M-50 -2Q-22 -82 -31 -171H14L42 -4Z',color('cream'))+
      p('M-41 -42L26 -74L20 -101L-35 -75ZM-33 -112L19 -135L15 -157L-31 -147Z',brick)+
      p('M-11 -169L14 -170L41 -3L12 -6Z','#61415f52','none')+
      l('M-25 -146L-27 -119M-31 -94L-32 -74M-36 -47L-39 -27','#fff7c482',5)+arch(-6,2,1)+
      r(-41,-178,67,17,color('wood'),6)+r(-31,-215,47,39,lamp,3)+
      g('beam',p('M-9 -199L-256 -219L-244 -143Z','#fff49d53','none')+
        p('M-9 -199L240 -190L240 -128Z','#fff69945','none'))+
      l('M-18 -212v34M5 -212v34','#633244',4)+
      p('M-42 -212L-9 -244L25 -212Z',brick)+d(-9,-245,6,gold,2)+
      g('lit',d(-8,-197,57,light)+d(-8,-197,26,color('shine'))+glimmer(-9,-197,.85))+
      l('M-45 -186V-166H28V-187M-44 -186H30M-37 -184V-166M21 -184V-166',ink,2)+
      at(57,4,p('M-32 0L-30 -48L6 -84L37 -44L42 -3Z','#7dccac')+
        p('M-45 -46L6 -96L46 -40L31 -37L4 -73L-32 -35Z',brick)+pane(-13,-40,31,27)+flag(6,-90,.65))+
      garden(-54,6,.4);
  }
  function skyscraper(){
    return e(0,3,100,23,'#120b3480')+g('signal',l('M0 -170V-227M-14 -189L0 -218L14 -189',ink,4)+
      d(0,-226,18,color('sunset'))+d(0,-226,5,'#ffe5af',2,'#ff445d'))+
      p('M-77 -4L-84 -101L-58 -104L-64 -153L-39 -156L-27 -189L0 -208L27 -189L40 -156L62 -152L56 -102L82 -98L74 -2Z',color('tower'))+
      p('M-5 -201L26 -187L32 -154L54 -148L50 -101L71 -97L67 -4H14Z','#302555','none')+
      l('M-81 -92L-52 -96L-57 -147L-33 -151L-22 -183M24 -185L32 -151L55 -147L51 -97L77 -93','#c195d6',4)+
      repeat(2,i=>at(i?28:-50,-137,repeat(7,j=>r(0,j*17,21,8,j%3?lamp:'#a58ae1',1,1.5))+repeat(4,j=>r(i?28:-21,j*16+54,15,8,j%3?lamp:'#8b83d4',1,1.5))))+
      p('M-15 -2L-21 -120L0 -161L21 -119L15 -2Z','#3f326c')+
      l('M-17 -19L-23 -118L0 -155L22 -118L15 -19','#e9ac75',3)+
      d(0,-120,28,ink,2)+d(0,-120,24,gold,2)+text(0,-109,'$',35,'#58214a')+d(0,-120,60,light)+
      p('M-22 -53L0 -74L21 -53L28 -15L-26 -15Z',color('tower'))+arch(0,0,.79)+
      p('M-26 -3H26L40 8H-40Z',color('stone'))+garden(70,-4,.55)+garden(-68,3,.55);
  }
  function diner(){
    return e(0,2,116,24,'#16183d88')+smoke(37,-129)+
      p('M-106 -48Q-85 -95 -45 -87H68Q103 -82 105 -48L99 -10Q32 14 -96 -1Z',mint)+
      p('M-73 -90L13 -124L73 -91Z',gold)+
      at(7,-106,g('lid',p('M-40 2Q-33 -36 0 -34Q39 -31 43 2Z',color('cream'))+r(-48,1,97,8,gold,4)+d(0,-38,7,gold,2)+
        l('M-32 -8Q-28 -22 -12 -24',paper,4)+glimmer(-22,-19,.78)))+
      repeat(4,i=>pane(-87+47*i,-46,31,25))+arch(-1,1,.82)+
      p('M-110 -52L-82 -89Q-8 -102 79 -91L111 -54Q7 -45 -110 -52Z',color('rose'))+
      repeat(9,i=>at(-85+i*21,-56,p('M0 0H13L9 -32H-3Z','#ffe7ac','none'),1,10-2*i))+
      p('M-112 -55Q16 -47 111 -57V-46Q24 -39 -112 -44Z',brick)+
      p('M-67 -87Q-5 -94 68 -87L63 -58H-63Z','#513051','#ffe193',2)+
      text(0,-66,'Sunny Days',20)+
      at(-94,-98,p('M-14 -19Q-12 -40 -3 -18L10 27L2 34Z',color('cream'),ink,2)+e(-12,-19,9,16,gold,2),1,-16)+
      at(99,-99,l('M-7 -21v20l8 6v36M1 3L8 -2V-21M1 0V-22','#e6b489',5),1,20)+
      garden(98,2,.58)+garden(-100,3,.55);
  }
  function ferry(){
    const fish=g('whale',p('M-84 -9Q-71 -67 -29 -60Q4 -57 13 -19Q56 -14 60 -39Q40 -53 49 -72Q67 -68 69 -57Q83 -76 97 -72Q95 -50 78 -46Q80 -16 56 -2Q-21 32 -84 -9Z','#528ed0')+
      p('M-81 -11Q-63 2 -15 -5Q-23 17 -63 10Z','#a2dbf2')+d(-47,-26,10,paper,2)+d(-51,-26,5,ink)+
      pathSpout());
    function pathSpout(){
      return p('M-36 -61Q-51 -90 -77 -84Q-73 -109 -42 -88Q-56 -115 -42 -123Q-29 -118 -32 -86Q-18 -115 7 -97Q-19 -94 -31 -60Z','#78e7ff','#232d59',2)+
        d(-62,-107,6,'#c1f1ff')+d(1,-78,5,'#c1f1ff');
    }
    return at(642,538,g('ferry',e(0,14,113,16,'#09173a80')+
      g('ferryboat',g('wave',smoke(19,-71)+
        p('M-100 -14L99 -19L77 13Q-4 26 -74 15Z',brick)+
        p('M-90 -4Q-9 2 91 -7L88 1Q35 10 -85 5Z',paper,ink,2)+
        r(-67,-46,126,31,color('cream'))+repeat(6,i=>r(-60+i*19,-39,13,14,lamp,3,2))+
        r(-76,-55,148,10,brick)+r(8,-78,22,22,color('wood'))+r(3,-83,32,9,gold)+
        p('M-46 -55L-38 -76H-4L1 -55Z',gold)+r(-33,-73,20,13,lamp,3,2)+
        flag(61,-55,.51)+d(-42,-3,22,ink)+d(-42,-3,18,brick,2)+
        at(-42,-3,g('wheel',repeat(4,i=>at(0,0,l('M0 -16v32',paper,3.5),1,i*45))+d(0,0,6,gold,2)))+
        l('M-115 10Q-74 20 -41 15T75 12M-65 22Q12 32 67 19','#95def2',3)+glimmer(-62,-44,.83))))+
      at(65,-19,fish,.87));
  }
  function owl(){
    return g('owl',p('M-15 2L-19 -28L-7 -21L9 -22L20 -30L14 7Q0 25 -15 2Z','#b87852',ink,2)+
        d(-7,-10,8,gold,1.5)+d(7,-10,8,gold,1.5)+d(-6,-11,4,ink)+d(6,-11,4,ink)+
        p('M-4 -3L0 4L5 -3Z',rim,ink,1.3)+l('M-6 11v4M5 11v4',rim,3));
  }
  // A package is snagged on a mooring post. A shipping label is also a
  // picture clue, so the delivery can be solved with sound turned off.
  function parcel(){
    const label=at(4,15,r(-20,-15,40,30,paper,3,2)+at(0,3,owl(),.57),1,7);
    const lid=r(-38,-14,76,18,brick,4,3)+r(-6,-14,12,18,gold,0,2)+
      p('M0 -13Q-35 -20 -19 -30Q-8 -36 0 -13Q10 -36 22 -28Q31 -16 0 -13Z',rim,ink,3);
    const letter=p('M-30 -28H30V10H-30Z',paper)+p('M-30 -28L0 -6L30 -28',gold)+
      d(0,-5,6,brick,2)+at(48,-16,r(-22,-22,44,44,paper,7,3)+at(0,5,owl(),.78),1,11);
    return at(714,427,
      e(0,33,54,9,'#12365a88')+l('M-51 -47Q-48 -4 -24 4',ink,7)+l('M-51 -47Q-48 -4 -24 4',rim,3)+
      d(1,-6,75,light)+g('bundle',
        g('postcard',at(-4,-30,letter,.92,-9))+
        p('M-33 -7H33L30 36H-32Z',color('wood'))+
        p('M-32 -7H20V35H-32Z',gold)+r(-13,-6,10,41,brick,1,2)+
        g('boxtop',lid)+label+glimmer(38,-19,1.2))+
      g('mail-stamp',d(0,0,29,brick,3)+d(0,0,22,paper,2)+at(0,6,owl(),.86)+glimmer(26,-24,1.35)),1,10);
  }
  function framing(){
    function side(c,t){
      const branch=p('M0 620V0H120Q55 40 34 96Q117 64 185 14L182 34Q130 72 106 89Q172 73 229 95Q128 74 46 119Q17 171 20 339Q79 255 124 297Q75 285 42 365Q9 453 66 585L100 620Z',color('night'),ink,3)+
        l('M24 389Q57 285 106 292M35 121Q102 90 131 88M49 83Q90 63 115 47','#34506a',4);
      const leaves=repeat(50,i=>at(10+i*73%232,-7+i*i*17%69,at(0,0,
        p('M-35 -2Q-44 -27 -23 -23Q-19 -43 2 -30Q22 -33 27 -13Q45 -8 30 10Q21 24 5 14Q-16 30 -21 11Q-36 18 -35 -2Z',i%3?c:t,'#111c3b',1)+
        l('M-16 9Q-4 22 4 11M10 13Q18 20 30 6',i%3?'#45988b87':'#655789ad',3),.44+i%4*.21),1-i%5*.065,i*37%67-35));
      return '<g transform="scale(.64 1)">'+branch+leaves+'</g>'+
        at(48,146,l('M0 -45L-7 12','#1b2041',3)+g('swing',at(-7,21,d(0,0,61,light)+r(-11,-15,22,28,brick,8,2)+e(0,0,9,13,lamp,1)+
          r(-10,-18,20,5,'#301d33',2,1)+r(-10,12,20,5,'#301e37',2,1)+l('M0 17v10',rim,3))))+
        p('M0 503Q91 448 180 532Q227 548 264 545Q317 561 364 626H0Z',color('night'))+
        repeat(9,i=>at(i*37,509+Math.sin(i*1.1)*8+i*10,bush(0,3,1.25-i*.056)))+
        repeat(40,i=>at(8+(i*31)%349,531+(i*79)%74,p('M0 14Q0 -18 -15 -30Q4 -21 5 0Q11 -17 25 -16Q15 -10 6 17Z',i%2?'#0a273b':'#1b4c52','none'),.44+.1*(i%6),i*17%61-30))+
        repeat(6,i=>at(93+i*29,545+i*10+15*Math.sin(i),r(-4,-11,8,10,color('cream'),2,1)+p('M-17 -11Q-14 -39 0 -34Q13 -33 18 -13Q-1 -7 -17 -11Z',i%2?brick:gold,ink,2)+
          d(-6,-23,3,paper)+d(6,-17,2,paper)+d(2,-28,2,paper),.45+i%3*.31,i%2?-14:21));
    }
    return side('#14284e','#1f1c4b')+'<g transform="translate(1200 0) scale(-1 1)">'+side('#174358','#231d51')+'</g>'+
      repeat(25,i=>at(i*189%1187,477+i*43%139,g('bug',d(0,0,10,light)+d(0,0,1.7,paper))))+
      at(73,78,owl());
  }
  const stops=[
    ['hq','Archive',207,240,221,205,office],
    ['daycare','Classroom',269,457,225,169,school],
    ['charity','Marina',613,340,220,256,beacon],
    ['seniors','Kitchen',986,466,240,182,diner],
    ['finale','Tower',968,245,185,240,skyscraper]
  ];
  function sign(label,open,won){
    const w=label.length*11+55;
    const icon=won?at(-w/2+9,-1,g('lit',d(0,0,17,gold,2)+p('M0 -12L4 -4L12 -3L6 3L8 12L0 7L-8 11L-6 3L-12 -3L-4 -4Z',paper,'#683641',1.8))):
      open?at(-w/2+12,0,l('M-4 -6L2 0L-4 6',paper,3.8)):
      at(-w/2+11,0,p('M-5 -2V-6Q0 -16 5 -6V-1', 'none','#d4dcf1',3)+r(-8,-3,16,13,'#b5bfd7',3,2)+d(0,2,2,ink));
    return g('sign',r(-w/2,-14,w,34,ink,8,2)+
      r(-w/2,-17,w,34,open?color('wood'):'#232849',8,3,open?'#eeaa5e':'#7b7e9c')+
      text(8,7,label,20,open?'#fff2b2':'#d0d6ef')+icon);
  }
  function draw({unlocked=['hq'],won=[]}={}){
    let art='',buttons='';
    for(const [id,label,x,y,w,h,paint] of stops){
      const open=unlocked.includes(id),done=won.includes(id);
      art+=at(x,y,g('site cm-'+id+(open?'':' cm-closed'),
        g('halo',e(0,-h*.39,w*.8,h*.72,light))+
        g('building',paint())+at(0,21,sign(label,open,done),1,id==='daycare'?3:-2)));
      buttons+='<button type="button" data-visit="'+id+'" '+(open?'':'disabled ')+
        'aria-label="'+label+(done?', souvenir collected':'')+(open?'':', locked')+'" style="left:'+(x-w/2)/12+'%;top:'+Math.max(0,y-h)/6.2+'%;width:'+w/12+'%;height:'+(h+43)/6.2+'%"></button>';
    }
    return '<div class="city-map" role="group" aria-label="Moon Tide Harbor">'+
      '<svg class="cm-chart" viewBox="0 0 1200 620" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+
      defs()+sky()+country()+art+ferry()+parcel()+framing()+'</svg>'+buttons+
      '<button type="button" data-harbor="ferry" aria-label="Sound the ferry whistle" aria-pressed="false"></button>'+
      '<button type="button" data-harbor="moon" aria-label="Wake the moon" aria-pressed="false"></button>'+
      '<button type="button" data-harbor="parcel" aria-label="Inspect the parcel on the dock" aria-pressed="false"></button>'+
      '<span class="sr-only cm-update" role="status"></span>'+
      '<button type="button" data-harbor="owl" aria-label="Hoot at the owl" aria-pressed="false"></button></div>';
  }
  document.addEventListener('click',event=>{
    const target=event.target.closest?.('.city-map [data-harbor]');
    if(!target)return;
    event.stopPropagation();
    const action=target.dataset.harbor;
    const map=target.closest('.city-map');
    const pressed=map.classList.toggle('cm-play-'+action);
    target.setAttribute('aria-pressed',String(pressed));
    const mail=map.querySelector('[data-harbor="parcel"]');
    const update=map.querySelector('.cm-update');
    if(action==='parcel'){
      map.classList.remove('cm-delivered');
      mail.setAttribute('aria-label',pressed?'Read the shipping label. The letter is for an owl.':'Inspect the parcel on the dock');
      update.textContent=pressed?'This letter is addressed to a little brown owl.':'The package is closed.';
      playSfx(pressed?'paper':'select');
      return;
    }
    if(action==='owl' && map.classList.contains('cm-play-parcel')){
      map.classList.remove('cm-play-parcel');
      map.classList.add('cm-delivered');
      mail.setAttribute('aria-pressed','false');
      mail.setAttribute('aria-label','Play the owl delivery again');
      update.textContent='Delivered! Find your Night shift badge in Souvenirs.';
      Wire.award('mail');
      saveGame();
      playSfx('stamp');
      return;
    }
    target.setAttribute('aria-label',action==='ferry'?(pressed?'Send the ferry home':'Sound the ferry whistle'):action==='moon'?(pressed?'Let the moon sleep':'Wake the moon'):'Hoot at the owl');
    if(typeof playSfx==='function')playSfx(action==='moon'?'key':action==='owl'?'gag-squeak':pressed?'gag-sedan':'gag-juice');
  },true);
  return {draw};
})();
