/* Painted details are registered to the 1060 × 596 artboard. They never intercept
   input. Keep them mounted while the game's evidence/NPC buttons are rebuilt. */
const StageArt = (() => {
  const world = document.getElementById('sceneWorld');
  let set, room, distracted;
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const gleam = (x, y, delay = 0) => `<g transform="translate(${x} ${y})">
    <path class="stage-gleam" style="animation-delay:${delay}s" d="M0 -13 Q1 -1 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 -1 0 -13" fill="#fffde3" stroke="#ffc676" stroke-width=".7"/></g>`;
  const steam = (x, y) => `<g transform="translate(${x} ${y})" fill="none" stroke="#ffedcd" stroke-linecap="round">
    ${repeat(3, i => `<path class="stage-steam" style="animation-delay:-${i * .91}s" stroke-width="${2 + i / 2}" d="M${i * 5} 0 q8 -9 0 -15 t0 -13"/>`)}</g>`;
  const dust = (x, y, width, height) => `<g fill="#fff4cc">${repeat(22, i =>
    `<circle class="stage-mote" cx="${x + width * ((i * 37) % 101) / 101}" cy="${y + height * ((i * 73) % 97) / 97}" r="${.65 + i % 4 * .27}" style="animation-delay:-${i * 1.74}s;animation-duration:${5 + i % 5}s"/>`)}</g>`;
  const leaves = color => `<g>${repeat(4, i => `<g transform="translate(${35 + i * 48} ${66 + i * 3})">
    <g class="stage-leaf" style="animation-delay:-${[2,6,11,17][i]}s;animation-duration:${[13,17,15,19][i]}s">
      <path d="M-7 2 Q-5 -7 7 -4 Q5 5 -5 3 L-10 6" fill="${color}" stroke="#4c4527" stroke-width=".9"/>
      <path d="M-6 3 L3 -2" stroke="#7c6026"/></g></g>`)}</g>`;
  const definitions = `<defs>
    <linearGradient id="set-beam" x1="100%" y1="0%" x2="20%" y2="100%">
      <stop stop-color="#ffeca6" stop-opacity=".58"/><stop offset=".65" stop-color="#ffdb8f" stop-opacity=".14"/><stop offset="1" stop-color="#ffdb8f" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="set-glow"><stop stop-color="#fff2af" stop-opacity=".8"/><stop offset="1" stop-color="#ffbd51" stop-opacity="0"/></radialGradient>
    <radialGradient id="set-mist"><stop stop-color="#d794ff" stop-opacity=".73"/><stop offset="1" stop-color="#9f6aec" stop-opacity="0"/></radialGradient>
    <linearGradient id="set-shade" x2="0" y2="1"><stop stop-color="#152942" stop-opacity="0"/><stop offset="1" stop-color="#131b31" stop-opacity=".28"/></linearGradient>
    <linearGradient id="set-red" x2="0" y2="1"><stop stop-color="#ff7357"/><stop offset=".38" stop-color="#d9230d"/><stop offset="1" stop-color="#700b0c"/></linearGradient>
    <linearGradient id="set-blind" x2="0" y2="1"><stop stop-color="#657380"/><stop offset="1" stop-color="#293044"/></linearGradient>
  </defs>`;

  function office() {
    return `
    <clipPath id="set-sky"><path d="M533 55H668V109H593L565 94H533ZM680 55H809V101H766L744 79H712L702 109H680Z"/></clipPath>
    <g clip-path="url(#set-sky)"><g class="stage-flight" fill="#202443">
      <path d="M540 88l9 -1 5 -5h2l-2 5h7l3 -3h1l-1 5 -20 1z"/>
      <circle class="stage-blink" cx="542" cy="89" r="1.2" fill="#ffa58e"/></g></g>
    <g fill="#ffe0a3" class="stage-blink"><rect x="611" y="131" width="3" height="4"/><rect x="615" y="131" width="3" height="4"/>
      <rect x="724" y="93" width="3" height="4"/><rect x="728" y="93" width="3" height="4"/><rect x="778" y="148" width="4" height="5"/></g>
    <g fill="url(#set-blind)" stroke="#121629" stroke-width="1.3">
      <path d="M516 48L821 49V54L516 58Z"/><path d="M516 60L820 55L819 61L517 68Z"/>
      <path d="M517 75L817 62L819 67L516 83Z"/>
      <path d="M532 54V92L786 68V50" stroke-width="1" fill="none"/>
    </g>
    <path fill="url(#set-beam)" opacity=".58" d="M537 84L806 68L373 433L-40 496Z"/>
    <path fill="url(#set-beam)" opacity=".44" d="M540 73L810 62L375 306L0 393Z"/>
    <path fill="url(#set-beam)" opacity=".36" d="M544 61L812 55L340 252L0 307Z"/>
    <path fill="url(#set-beam)" opacity=".65" d="M474 380H688L312 594H0V552Z"/>
    <ellipse class="stage-lamp" cx="482" cy="217" rx="105" ry="88" fill="url(#set-glow)"/>
    ${dust(291,118,312,272)}${steam(873,181)}${steam(670,230)}
    <g class="stage-phone">
      <path d="M494 236Q495 227 518 227Q542 227 543 235L543 241Q541 245 531 242L529 235Q518 233 507 236L506 242Q499 245 494 242Z" fill="url(#set-red)" stroke="#390e13" stroke-width="1.8"/>
      <path d="M499 232Q513 226 532 230" stroke="#ffac65" stroke-width="1.5" fill="none"/>
    </g>
    <g class="stage-ring" fill="none" stroke="#ffe999" stroke-width="2.6" stroke-linecap="round">
      <path d="M488 231q-4 -4 0 -8M482 234q-8 -8 0 -16M549 232q4 -4 0 -8M555 234q8 -8 0 -16"/>
    </g>
    <g class="stage-cradle">
      <path d="M494 238Q491 223 510 226H533V239Z" fill="#463226"/>
      <path d="M533 226L542 231L545 237H533Z" fill="#47503c"/>
      <path d="M493 236H544V245H492Z" fill="#412516"/>
      <path d="M529 224V235M524 222V231M519 225V230" stroke="#28190e" stroke-width="2"/>
      <path d="M534 234H545V242H533Z" fill="#b89069"/><path stroke="#806146" d="M533 237H545M533 240H545"/>
      <path d="M492 255L508 234H526L541 248L541 256L525 259H492Z" fill="#791117" stroke="#310e0f" stroke-width="1.7"/>
      <path d="M493 250L508 234H526L525 251Z" fill="#d83a26" stroke="#471416" stroke-width="1.4"/>
      <path d="M508 235V230L511 230V235M522 235V230L525 230V235" fill="#f3502d" stroke="#461111" stroke-width="1.3"/>
      <ellipse cx="512" cy="242" rx="8.8" ry="5.8" fill="#5b2114" stroke="#28140c" stroke-width="1.5"/>
      <ellipse cx="512" cy="242" rx="7.2" ry="4.2" stroke="#ffe596" stroke-width="2" stroke-dasharray="2 1" fill="none"/>
      <ellipse cx="512" cy="242" rx="4.2" ry="2.3" fill="#ffe49c"/>
      <path d="M493 254C466 246 470 274 484 284Q523 320 472 329" fill="none" stroke="#281719" stroke-width="4"/>
      <path d="M493 254C466 246 470 274 484 284Q523 320 472 329" fill="none" stroke="#be3a23" stroke-dasharray="2 2" stroke-width="2.7"/>
    </g>
    <g fill="none" stroke="#492f23" stroke-linejoin="round" stroke-width="1.7">
      <g transform="translate(210 175) rotate(-3)"><path d="M-12 3V-5L0 -14L12 -5V3ZM-3 3V-4H3V3M-15 -4L0 -16L15 -4"/><path d="M-10 -4H-6V0H-10ZM6 -4H10V0H6Z" fill="#492f23"/></g>
      <g transform="translate(274 167) rotate(7)" fill="#492f23">
        <path d="M-8 2Q0 -13 8 2Q10 8 2 6H-2Q-10 8 -8 2Z"/>
        ${repeat(4,i=>`<ellipse cx="${-10.5+i*7}" cy="${i===0||i===3?-6:-11}" rx="2.1" ry="3.5"/>`)}
      </g>
      <g transform="translate(327 170) rotate(6)"><path d="M-12 5Q-11 -7 0 -7Q11 -7 12 5ZM-15 5H15L12 8H-12Z"/><circle cy="-10" r="2"/></g>
      ${repeat(3,i=>`<g transform="translate(${[210,274,327][i]} ${[189,183,186][i]})">
        <path d="M-13 0H9M-12 3H3" stroke-width="1" stroke="#865c3e"/>
        <circle r="15" cy="-15" fill="none" stroke="#b22a1a" stroke-dasharray="82 18"/></g>`)}
    </g>
    <g fill="#855123" stroke="#341d15" stroke-linejoin="round" stroke-width="1.7">
      <ellipse cx="917" cy="367" rx="72" ry="9" fill="#492819" opacity=".38" stroke="none"/>
      <path d="M863 304L939 299L960 310L882 317Z" fill="#352621"/>
      ${repeat(6,i=>`<g transform="translate(${865+i*2} ${304-i*3}) rotate(${[1,4,3,-2,1,4][i]})">
        <path d="M0 0H14L17 -4H34L37 0H68V25H0Z" fill="${['#dbb778','#d27d42','#eed4a4'][i%3]}"/>
        <path d="M6 4H60M6 7H43" stroke="#936c48" stroke-width="1"/></g>`)}
      <path d="M862 301L883 310V366L863 352Z" fill="#986339"/>
      <path d="M883 311L959 306V361L883 366Z" fill="#b9834d"/>
      <path d="M880 309L962 304V317L880 322Z" fill="#d1a269"/>
      <path d="M862 301L880 309V322L862 313Z" fill="#aa713e"/>
      <g transform="translate(920 341) rotate(-8)"><rect x="-25" y="-11" width="50" height="22" fill="#fce7bb"/>
        <text x="0" y="3" text-anchor="middle" stroke="none" fill="#8b2b1e" font-size="10" font-weight="900" font-family="monospace">URGENT</text>
        <path d="M-20 6H20" stroke="#a93520" stroke-width="1.2"/>
      </g>
    </g>
    ${repeat(3, i => `<g class="stage-solved" data-solved="${i + 1}" transform="translate(${[210,274,327][i]} ${[175,167,170][i]}) rotate(${[-9,0,10][i]})">
      <rect x="-16" y="-16" width="32" height="34" fill="#fff0cc" stroke="#75462c"/>
      <path d="M-10 -6H10M-10 -1H6M-10 4H9" stroke="#b9aa90" stroke-width="2"/>
      <circle r="12" fill="none" stroke="#c3311d" stroke-width="2"/><path d="M-6 0l5 6 7 -12" stroke="#c3311d" fill="none" stroke-width="3"/>
      <circle cy="-15" r="2.5" fill="#b13616" stroke="#502922"/></g>`)}`;
  }

  function daycare() {
    return `
      <path d="M940 0H1060V90L356 505L120 473Z" opacity=".32" fill="url(#set-beam)"/>
      <g class="stage-rays" fill="url(#set-beam)"><path d="M988 36L579 519L484 537Z"/><path d="M988 36L180 273L93 261Z"/></g>
      <circle cx="988" cy="36" r="117" class="stage-lamp" fill="url(#set-glow)"/>
      <g class="stage-birds" fill="none" stroke="#384963" stroke-width="1.6" stroke-linecap="round">
        ${repeat(3, i => `<path d="M-9 2Q-4 -4 0 0Q4 -4 9 2" class="stage-wing" style="animation-delay:-${i*.18}s" transform="translate(${i*22} ${[26,37,28][i]})"/>`)}
      </g>
      <path class="stage-sheen" fill="#eeffff" d="M154 254L190 209H201L165 254ZM746 262L790 209H798L754 262ZM902 257L942 212H950L910 257Z"/>
      ${leaves('#b6c744')}
      ${gleam(120,304,-.8)}${gleam(929,286,-3)}
      <g class="stage-taillight">
        <path d="M988 335Q1007 341 1036 337L1021 347Q1001 351 988 335" fill="#ff7444"/>
        <ellipse cx="1014" cy="342" rx="42" ry="18" fill="url(#set-glow)"/>
      </g>
      <g class="stage-loose-note">
        <path d="M831 254l10 -1 2 13 -10 1z" fill="#ffe27f" stroke="#673323"/>
        <path d="M833 258h6M833 261h5" stroke="#ad6442"/><circle cx="836" cy="254" r="1.4" fill="#c53421"/>
      </g>
      <path class="stage-desk-top" d="M587 310L621 310L625 318L591 318Z" fill="#e6ad61"/>`;
  }

  function rescue() {
    return `
      <path d="M1002 91L0 588H325Z" fill="url(#set-beam)" opacity=".32"/>
      <circle cx="1002" cy="105" r="132" fill="url(#set-glow)" class="stage-lamp"/>
      ${[349,541,732].map(x=>`<ellipse cx="${x}" cy="72" rx="48" ry="57" fill="url(#set-glow)" opacity=".34"/>`).join('')}
      ${leaves('#ed9e34')}${gleam(848,214,-.6)}${gleam(583,305,-2.7)}
      <g class="stage-sign">
        <path d="M700 246l14 -20 15 20" stroke="#31251b" fill="none"/>
        <rect x="698" y="242" width="32" height="24" rx="2" fill="#f5ad42" stroke="#291911" stroke-width="2"/>
        <g fill="#392011" font-family="sans-serif" text-anchor="middle" font-weight="900" font-size="7"><text x="714" y="252">DOG</text><text x="714" y="260">RESCUE</text></g>
      </g>
      <g class="stage-box-top">
        <path d="M379 327H415V341H379Z" fill="#25232d"/><path d="M379 332H415" stroke="#b6b1a1" stroke-width="2"/>
        <path d="M376 342L383 336H415L418 342Z" fill="#c78734" stroke="#251c19" stroke-width="1.5"/>
      </g>
      <g class="stage-bone" stroke="#340d13" stroke-width="1.6"><path fill="#e33525" d="M389 334q-7 -7 -7 1l1 2q-3 9 6 6l2 -3 13 1q7 7 8 0l-2 -3q4 -7 -3 -6l-3 3z"/>
        <path d="M391 336h11" stroke="#ffbb84"/></g>
      <g class="stage-jar"><path d="M644 288l9 8 -8 6z" fill="#ffce39" stroke="#965523"/>
      ${repeat(3,i=>`<ellipse cx="${637 + i * 5}" cy="${311 - i * 2}" rx="4" ry="2" fill="#ffcf5c" stroke="#915226"/>`)}</g>`;
  }

  function center() {
    return `
    <path fill="#bfaa95" d="M323 1H553L549 28L466 30L459 31L460 39L431 39L427 30L323 29Z"/>
    <path fill="#457672" d="M423 33H464V43H423Z"/>
    <path fill="none" stroke="#69503e" d="M326 29L552 30M426 33L462 33"/>
    <g transform="translate(438,11) scale(1 .245)" fill="#6f4c34" stroke="#231910" stroke-width="2">
      <g class="stage-fan">${repeat(4,i=>`<g transform="rotate(${i*90})"><path d="M4 -7L97 -15Q110 -15 110 -6V5Q110 16 99 15L5 7Z"/>
        <path d="M9 -5L99 -11" stroke="#9a7551" stroke-width="3"/></g>`)}</g>
    </g>
    <ellipse cx="438" cy="7" rx="17" ry="10" fill="#4d3623" stroke="#261810" stroke-width="2"/>
    <ellipse cx="438" cy="11" rx="13" ry="6" fill="#806542" stroke="#261810" stroke-width="2"/>
    <path d="M674 122L674 101" stroke="#af341c" stroke-width="1.3" class="stage-clock"/><circle cx="674" cy="122" r="2" fill="#392f25"/>
    <path d="M1060 101L441 489L163 512L1060 41Z" fill="url(#set-beam)" opacity=".32"/>
    ${dust(678,195,319,220)}${gleam(871,227,-1)}${gleam(981,265,-2)}
    <g class="stage-bingo">${repeat(6,i=>`<circle cx="${336 + i * 5}" cy="${258+i%3*5}" r="3" fill="${['#db4924','#f7da72','#3ac8c9'][i%3]}" stroke="#222839"/>`)}</g>`;
  }

  function tower() {
    return `
    <g fill="url(#set-glow)" class="stage-lamp"><ellipse cx="214" cy="110" rx="42" ry="54"/><ellipse cx="833" cy="110" rx="42" ry="54"/></g>
    <g stroke-linecap="round" fill="none">
      ${['M512 131Q512 148 526 148H569Q583 148 583 161','M604 130V155','M695 131Q695 148 681 148H637Q624 148 624 161'].map((d,i)=>`<path class="stage-transfer" style="animation-delay:-${i * .38}s" d="${d}" pathLength="100" stroke="#f5ffb9" stroke-width="4"/>`).join('')}
      <path d="M445 250H539M669 250H783" stroke="#70fff2" opacity=".45" stroke-width="1.5" class="stage-terminal"/>
    </g>
    <g fill="url(#set-mist)">${repeat(5,i=>`<ellipse class="stage-fog" cx="${979-i*9}" cy="${354+ i*7}" rx="${66+i*5}" ry="${21+i*4}" style="animation-delay:-${i * .87}s"/>`)}</g>
    ${gleam(916,93,-1.4)}${gleam(110,131,-4)}${gleam(884,236,-2.6)}
    <g class="stage-ledger-seal" transform="translate(604 178)">
      <rect x="-25" y="-23" width="50" height="43" rx="4" fill="#073945" stroke="#9cffc4" stroke-width="2"/>
      <path d="M-11 -4v-5a11 11 0 0 1 22 0v5M-15 -3h30v18h-30z" stroke="#beffc0" fill="#207865" stroke-width="3"/><circle r="3" cy="5" fill="#fff"/>
    </g>`;
  }

  const sets = { hq: office, daycare, charity: rescue, seniors: center, finale: tower };

  // Landmarks are local to each cel, so the lids, mouth and props follow the
  // same (occasionally mirrored) artwork all the way through a conversation.
  const cast = {
    hq:{witness:[353,'#ee9d68',[155,69,8],[183,67,6],[169,92,15]]},
    daycare:{
      owner:[530,'#b15c3c',[288,127,12],[331,127,8],[309,166,20]],
      witness:[530,'#ffc68d',[275,177,13],[327,176,11],[291,222,20]]
    },
    charity:{
      owner:[353,'#ed995e',[190,82,9],[226,82,8],[205,111,10]],
      witness:[353,'#efa47d',[169,77,10],[205,77,8],[186,110,17]]
    },
    seniors:{
      owner:[353,'#8b4c33',[147,62,7],[182,64,7],[165,95,12]],
      witness:[353,'#eaa57d',[182,77,10],[215,77,8],[196,110,12]]
    },
    finale:{owner:[353,'#9c512a',[163,66,8],[192,64,7],[181,99,10]]}
  };
  function face([size,skin,left,right,mouth],variant='',reaction='') {
    const [x,y,r] = mouth;
    return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true" class="stage-face ${variant}">
      <g class="stage-lids">${[left,right].map(([cx,cy,radius])=>`<g transform="translate(${cx} ${cy}) scale(${radius/10})">
        <ellipse rx="11.5" ry="9.5" fill="${skin}"/><path d="M-11 1Q-2 7 10 1" stroke="#351717" stroke-width="3" stroke-linecap="round" fill="none"/>
      </g>`).join('')}</g>
      <g class="stage-mouth" transform="translate(${x} ${y}) scale(${r/20})">
        <ellipse rx="20" ry="7" fill="${skin}"/>
        <path d="M-18 -3Q-1 -1 18 -3Q13 14 0 14Q-13 14 -18 -3" fill="#451417" stroke="#32100b" stroke-width="2.4"/>
        <path d="M-16 -2Q0 0 16 -2L14 2Q0 4 -14 2" fill="#fff3dc"/>
        <path d="M-8 10Q0 5 9 10Q1 15 -8 10" fill="#db6a66"/>
      </g>${reaction}</svg>`;
  }
  function objection() {
    return `<g class="stage-objection" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#76716f" stroke="#23181d" stroke-width="5" d="M296 287L320 264L344 331L302 333Z"/>
      <path fill="#625f60" d="M296 285L318 266L323 305L294 324Z"/>
      <ellipse cx="310" cy="166" rx="24" ry="11" fill="#af5639"/>
      <ellipse cx="311" cy="167" rx="11" ry="13" fill="#451518" stroke="#41120f" stroke-width="3"/>
      <path d="M304 174Q310 166 318 173Q312 182 304 174" fill="#eb7a6e"/>
      ${[290,331].map(x=>`<g transform="translate(${x} 126)"><ellipse rx="14" ry="12" fill="#fff9f0" stroke="#271410" stroke-width="3"/>
        <g class="stage-glance"><circle cx="5" r="7" fill="#270d06"/><circle cx="7" cy="-3" r="2" fill="white"/></g></g>`).join('')}
      <g class="stage-stop" stroke="#170f15" stroke-width="5">
        <path d="M326 240Q325 203 346 197Q359 195 375 212L402 237L425 210L460 237L417 282Q403 293 389 281L336 251" fill="#777372"/>
        <path d="M331 226Q363 251 401 265L448 218L456 236L414 280Q403 290 390 278L334 247Z" fill="#4f4c50" stroke="none"/>
        <path d="M392 257Q391 242 401 237M416 224L445 248" fill="none" stroke="#302d31" stroke-width="3"/>
        <path d="M427 214Q431 200 425 187Q418 166 427 167Q433 167 439 181L441 144Q444 133 451 142L453 173L461 136Q468 126 472 139L466 175L481 149Q491 145 490 156L478 186L490 177Q500 176 494 189L470 219L455 233Z" fill="#bd643f"/>
        <path d="M443 185Q456 191 454 204M448 222Q466 213 479 201L456 230Z" fill="#96482f" stroke="#783725" stroke-width="3"/>
      </g>
      <path fill="#ffdf3c" stroke="#261622" stroke-width="7" d="M379 12L413 19L389 78L373 75ZM381 86A12 12 0 1 0 382 86Z"/>
    </g>`;
  }
  function stageCast(key) {
    for (const [role,detail] of Object.entries(cast[key])) {
      const figure = world.querySelector('.npc-'+role);
      if (!figure || figure.querySelector('.stage-face')) continue;
      const reaction = key==='daycare' && role==='owner' ? objection() : '';
      figure.insertAdjacentHTML('beforeend',face(detail,'',reaction));
    }
    for (const id of ['nik','david']) {
      const body = world.querySelector('.actor-'+id+' .actor-sprite');
      if (!body || body.children.length) continue;
      const nick = id==='nik';
      const idle = nick ? [444,'#fab585',[217,97,12],[253,97,8],[230,126,15]]
        : [444,'#e9aa7d',[236,108,13],[280,108,9],[251,150,16]];
      const speaking = nick ? [444,'#f6b27f',[222,100,12],[260,100,9],[237,132,19]]
        : [444,'#edaf7e',[216,108,12],[264,108,8],[240,149,18]];
      body.innerHTML = face(idle,'at-rest')+face(speaking,'on-mic')+(key==='hq' ? receiver(nick) : '');
    }
  }
  function receiver(nick) {
    return `<svg viewBox="0 0 444 444" aria-hidden="true" class="stage-receiver">
      <g transform="${nick ? 'translate(0 0)' : 'translate(-6 6)'}" stroke="#43161a" stroke-width="5">
        <path d="M148 106Q135 192 238 198L247 179Q170 169 172 107Z" fill="#aa1e19"/>
        <path d="M154 112Q154 172 224 188" fill="none" stroke="#ed4a2d" stroke-width="6"/>
        <g transform="rotate(-17 166 110)">
          <rect x="143" y="88" width="41" height="52" rx="15" fill="#d73323"/>
          <ellipse cx="151" cy="113" rx="12" ry="22" fill="#a31c18"/>
          <path d="M148 100Q150 94 164 94" stroke="#ffb37c" stroke-width="4" fill="none"/>
        </g>
        <g transform="rotate(25 254 171)">
          <rect x="224" y="149" width="61" height="45" rx="14" fill="#db3421"/>
          <ellipse cx="254" cy="181" rx="28" ry="18" fill="#a8201a"/>
          <path d="M233 157Q241 153 260 156" stroke="#ff9864" stroke-width="4" fill="none"/>
        </g>
      </g></svg>`;
  }
  function render(key) {
    if (key !== room) {
      set?.remove();
      room = key;
      distracted = state.firstCase.distracted;
      if (!sets[key]) return;
      set = document.createElement('div');
      set.className = 'stage-art';
      set.setAttribute('aria-hidden','true');
      set.innerHTML = `<svg viewBox="0 0 1060 596" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        ${definitions}${sets[key]()}<rect x="0" y="377" width="1060" height="219" fill="url(#set-shade)"/></svg>`;
      world.insertBefore(set, document.getElementById('hotspotLayer'));
    }
    if (!sets[key]) return;
    stageCast(key);
    if (key === 'hq') set.querySelectorAll('[data-solved]').forEach(card => card.classList.toggle('visible', Number(card.dataset.solved) <= state.completedCases.size));
    if (key === 'daycare') {
      if (!distracted && state.firstCase.distracted) world.querySelector('.npc-owner')?.classList.add('to-sedan');
      distracted = state.firstCase.distracted;
      set.classList.toggle('sedan-on', distracted);
      set.classList.toggle('note-ready', state.interviews.daycare.witness && !state.collected.daycare.has('note'));
    }
    if (key === 'finale') set.classList.toggle('traced', state.finaleFound.has('money-monitor'));
  }

  function react(id) {
    if (!set) return;
    set.classList.remove('notice-lift');
    if (id) set.dataset.action = id;
    else delete set.dataset.action;
  }
  // Project directly from the tool tip into the current object. The clip
  // and scanner sweep use the same world coordinates as the hit area.
  function scan(david, source, effect) {
    if (!source) return;
    const beam = world.querySelector('.scene-scan-beam');
    if (!beam) return;
    const depth = WalkModel.depth(david.y);
    const u = (david.x+david.facing*9.08*depth)*10.6;
    const v = (david.y-20.33*depth)*5.96;
    const x = source[0]*10.6, y = source[1]*5.96;
    const w = source[4]*5.3, h = source[5]*2.98;
    const left = x-w, right = x+w, top = y-h, bottom = y+h;
    const color = effect==='scanning-scene' ? '#b890ff' : '#70ffdc';
    beam.innerHTML = `<svg viewBox="0 0 1060 596" preserveAspectRatio="none" aria-hidden="true">
      <g fill="${color}" stroke="${color}" stroke-linejoin="round">
        <path d="M${u} ${v}L${left} ${top}H${right}Z" opacity=".33"/>
        <path d="M${u} ${v}L${left} ${bottom}H${right}Z" opacity=".39"/>
        <rect x="${left}" y="${top}" width="${2*w}" height="${2*h}" fill-opacity=".18" stroke-width="2" rx="3"/>
        <path style="--scan-height:${2*h}px" class="stage-scan-line" d="M${left} ${top}H${right}" stroke-width="3" stroke="#fff"/>
        <circle cx="${u}" cy="${v}" r="4" fill="#fff" stroke-width="3"/>
      </g></svg>`;
  }
  /* The four supplied walk cels all have the same leading leg. Use the
     original shoulders, hands, faces and shoes on an alternating stride.
     A planted foot moves back by the same distance the actor travels. */
  const rigs = {};
  // The menu and David's reaction use the same registered drawing.
  function reactionCel() {
    const svg = document.querySelector('.double-take')?.cloneNode(true);
    if (!svg) return null;
    svg.setAttribute('width','444');
    svg.setAttribute('height','444');
    const image = new Image();
    image.src = 'data:image/svg+xml;charset=utf8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    return image;
  }
  function rigFor(actor) {
    if (rigs[actor.id]) return rigs[actor.id];
    const sheet = new Image();
    const nick = actor.id === 'nik';
    sheet.src = nick ? 'assets/nik-walk-sheet.png' : 'assets/david-walk-sheet.png';
    return rigs[actor.id] = {
      sheet, reaction:nick ? null : reactionCel(),
      torso: new Path2D(nick
        ? 'M0 0H445V175H279L268 259L262 289L175 283L154 220L150 165H0Z'
        : 'M0 0H445V213H287L283 252V306L171 302L157 270L164 209L144 171H0Z'),
      arm: new Path2D(nick
        ? 'M177 174Q196 175 196 196L169 236L162 278L183 288Q209 308 177 329L97 317L104 282L120 271L124 232Q139 185 177 174Z'
        : 'M169 190Q214 197 184 236L164 254L160 278L168 300L154 325L99 317L107 266Q123 204 169 190Z'),
      farArm: new Path2D(nick
        ? 'M267 190L281 193L307 205H353V278L269 264L263 227Z'
        : 'M284 212L299 208H355V307L288 286L287 263Z'),
      shoe: new Path2D(nick
        ? 'M211 379L239 377L270 367L310 387V420H202Z'
        : 'M220 382L250 379L278 375L319 382V420H219Z'),
      shoeX:nick ? 237 : 252,
      denim:nick ? ['#243951','#344d69','#456386'] : ['#263d56','#385877','#4a749a']
    };
  }
  function drawingSurface(actor) {
    if (!actor.canvas) {
      actor.canvas = document.createElement('canvas');
      // A shoe planted downstage can be well below the body cel as the
      // hips move upstage. Keep the same half-cel bleed on all four sides.
      actor.canvas.width = actor.canvas.height = 888;
      actor.canvas.className = 'stride-art';
      actor.el.appendChild(actor.canvas);
    }
    const ctx = actor.canvas.getContext('2d');
    if (!ctx) return false;
    actor.el.classList.add('articulated');
    ctx.setTransform(1,0,0,1,222,222);
    ctx.clearRect(-222,-222,888,888);
    ctx.lineJoin = ctx.lineCap = 'round';
    return ctx;
  }
  function stride(actor, steps, hurry, gait) {
    const rig = rigFor(actor);
    if (!rig.sheet.naturalWidth) return false;
    const ctx = drawingSurface(actor); if (!ctx) return false;
    const nick = actor.id === 'nik';
    const drive=gait.drive, beat=steps%1;
    const swing = Math.cos(Math.PI*(steps-.08))*drive;
    // The pelvis sinks *after* heel strike. The shoulders and backpack
    // arrive late. Nick bounds, David drives through the contact.
    const load=Math.sin(Math.PI*ease(beat/.42));
    const high=Math.sin(Math.PI*ease((beat-.24)/.76));
    const bounce=((nick ? 10 : 15)*load-(hurry ? 21 : nick ? 17 : 10)*high)*drive;
    const hip = (nick ? 275 : 287) + bounce;
    const scale=444/(20.4*WalkModel.depth(actor.y));
    const weight = (nick ? 4 : 7)*swing;
    const lean=((hurry ? .119 : nick ? .051 : .035) + .021*load)*drive;
    function part(clip, px, py, radians, offsetY, row=0) {
      ctx.save();
      ctx.translate(px,py+offsetY);
      ctx.rotate(radians);
      ctx.translate(-px,-py);
      ctx.clip(clip);
      ctx.drawImage(rig.sheet,0,row*443.5,443.5,443.5,0,0,444,444);
      ctx.restore();
    }
    const feet=gait.feet.map(foot=>({
      x:222+(foot.x-actor.x)*scale*actor.facing,
      ground:416+(foot.y-actor.y)*scale*9/16,
      lift:foot.lift || 0, phase:foot.swing
    }));
    for(const foot of feet) {
      ctx.fillStyle='rgba(34,17,23,'+(.56*(1-foot.lift))+')';
      ctx.beginPath();ctx.ellipse(foot.x+14,foot.ground,53,8,0,0,Math.PI*2);ctx.fill();
    }
    function leg(far) {
      const {x:footX,ground,lift,phase}=feet[far?1:0];
      const x = (far ? 232 : 195)+weight;
      // The supporting heel rolls up before the shoe swings through. The
      // pivot stays on the pavement, first at the heel, then under the toes.
      const support=phase===undefined;
      const push=support ? ease((beat-.64)/.36) : 1-ease(phase/.36);
      const land=support ? 1-ease(beat/.22) : ease((phase-.75)/.25);
      const toe=(.42*push-.15*land)*drive+(support ? 0 : lift*(.17+.36*Math.cos(Math.PI*phase)));
      const pivot=toe>0 ? 43 : -23;
      const ankleY=ground-37*Math.cos(toe)-pivot*Math.sin(toe)-lift*(hurry ? 51 : nick ? 38 : 29);
      const ankleX=footX+pivot*(1-Math.cos(toe))+37*Math.sin(toe);
      const bend=7+lift*(nick ? 37 : 29)+load*10*drive;
      const kneeX=(x+ankleX)*.5+bend;
      const kneeY=(hip+ankleY)*.5-(ankleX-x)*bend/148;
      const tube=(width,color,offset=0)=>{
        ctx.beginPath(); ctx.moveTo(x+offset,hip);
        ctx.lineTo(kneeX+offset,kneeY);ctx.lineTo(ankleX+offset,ankleY);
        ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
      };
      tube(59,'#11121d');tube(51,rig.denim[far ? 0 : 1]);tube(33,rig.denim[far ? 1 : 2],5);
      ctx.save();
      ctx.translate(ankleX,ankleY);
      ctx.rotate(toe);
      ctx.translate(-rig.shoeX,-378);
      part(rig.shoe,0,0,0,0,1);
      ctx.restore();
    }
    leg(true);leg(false);
    const angle = (hurry ? .73 : nick ? .64 : .45)*swing;
    ctx.save();ctx.translate(212+weight,hip);ctx.rotate(lean);
    ctx.translate(-212,-(nick?284:298));
    if (nick) {
      ctx.save();ctx.translate(165,175);ctx.rotate(.08*swing);ctx.translate(-165,-175);
      const bag = new Path2D('M182 170Q135 149 122 192Q108 230 123 264Q133 279 184 272Z');
      ctx.fillStyle='#292933';ctx.strokeStyle='#11121a';ctx.lineWidth=5;
      ctx.fill(bag);ctx.stroke(bag);ctx.restore();
    }
    ctx.save();
    ctx.translate(265,200);ctx.rotate(-angle+.09);
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(25,50);
    ctx.lineWidth=42;ctx.strokeStyle='#141620';ctx.stroke();
    ctx.lineWidth=35;ctx.strokeStyle=nick ? '#9b9fa8' : '#292b40';ctx.stroke();
    ctx.restore();
    part(rig.farArm,265,200,-angle+.09,0);
    part(rig.torso,213,280,-.018*swing,0);
    part(rig.arm,169,202,angle-.21,2*load);
    ctx.restore();
    return true;
  }
  function ease(t) { const u=Math.min(1,Math.max(0,t));return u*u*(3-2*u); }
  // Lead a reversal with the eyes. The head, jacket and planted feet each
  // pass through their own front-facing key.
  function pivotCel(ctx, sheet, t, nick) {
    const head=ease((t-.12)/.52), chest=ease((t-.25)/.62), feet=ease((t-.45)/.55);
    // Compress over the planted heel before the other foot comes around.
    const weight=Math.sin(Math.PI*ease(t/.79));
    const dip=19*weight;
    function cut(d, x, y, scale, origin=222) {
      ctx.save();
      ctx.translate(x,y); ctx.scale(scale,1); ctx.translate(-origin,0);
      ctx.clip(new Path2D(d));
      ctx.drawImage(sheet,0,443.5,443.5,443.5,0,0,444,444);
      ctx.restore();
    }
    const legs=nick ? 'M190 269H264V318H444V444H0V318H154L163 313Q199 315 191 286Z' : 'M169 278H284V327H444V444H0V327H158L168 309Z';
    const jacket=nick ? 'M0 136H145L175 120L271 153H302V307H262V275H166V319H0Z' : 'M0 168L151 168L166 144L219 142L291 154L337 184V322H281V289H166V322H0Z';
    const face=nick ? 'M0 0H444V127H272L247 160L216 152L174 135H0Z' : 'M0 0H444V155L279 177L250 187L216 177L174 145H0Z';
    if (feet<.3 || feet>.7) cut(legs,222,0,feet<.5 ? -1 : 1);
    else for (const side of [1,-1]) cut(nick ? 'M165 278H212V419H0V327H165Z' : 'M169 282H220V419H0V327H158L168 309Z',222,0,side,nick ? 212 : 220);
    ctx.save();
    ctx.translate(-18*weight,0);
    ctx.fillStyle=nick ? '#90939d' : '#85201d';
    ctx.beginPath();ctx.ellipse(222,162+dip,49,25,0,0,Math.PI*2);ctx.fill();
    if (chest<.28 || chest>.72) cut(jacket,222+12*(chest-.5),dip,chest<.5 ? -1 : 1);
    else for (const side of [1,-1]) cut(nick ? 'M0 141L157 130H239V274H193V323H0Z' : 'M0 170L157 168L170 145H250V289H161V318H0Z',222,dip,side*.86,nick ? 238 : 249);
    const cx=222+12*Math.sin(Math.PI*head);
    if (head<.22 || head>.78) cut(face,cx,dip,head<.5 ? -1 : 1);
    else {
      ctx.save();
      ctx.translate(cx,dip);
      ctx.rotate((head-.5)*.2);
      for (const side of [1,-1]) cut(nick ? 'M0 0H236V159L197 158L161 126H0Z' : 'M0 0H261V186L226 181L179 146H0Z',0,0,(nick ? .85 : .72)*side,nick ? 235 : 260);
      if(nick)ctx.translate(0,-11);
      ctx.fillStyle='#f4b17d';
      ctx.beginPath();ctx.ellipse(0,139,29,13,0,0,2*Math.PI);ctx.fill();
      ctx.fillStyle='#fff5e6';ctx.strokeStyle='#422b23';ctx.lineWidth=3;
      for (const x of [-23,23]) {
        ctx.beginPath();ctx.ellipse(x,108,15,9,0,0,Math.PI*2);ctx.fill();ctx.stroke();
        ctx.fillStyle=nick ? '#135181' : '#201919';ctx.beginPath();ctx.arc(x+5,108,8,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#fff5e6';ctx.fillRect(x+6,103,3,3);
      }
      ctx.translate((head-.5)*18,0);
      ctx.beginPath();ctx.moveTo(4,117);ctx.quadraticCurveTo(19,139,-7,132);ctx.stroke();
      ctx.beginPath();ctx.moveTo(-21,145);ctx.quadraticCurveTo(0,155,22,143);ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  function turn(actor,t) {
    const rig=rigFor(actor);
    if(!rig.sheet.naturalWidth) return false;
    const ctx=drawingSurface(actor); if(!ctx) return false;
    pivotCel(ctx,rig.sheet,t,actor.id==='nik');
    return true;
  }
  // A gag has one instant of contact. The echo lives on the actor canvas so
  // it can overlap a sleeve or face, and vanishes on the very same cancel.
  function accent(ctx,prop,x,y,t) {
    if(t<.54 || x>615 || y< -150) return;
    const u=(t-.54)/.46, progress=1-(1-u)**3;
    ctx.save();ctx.translate(x,y);ctx.globalAlpha=1-ease((u-.62)/.38);
    ctx.strokeStyle='#331d20';ctx.lineWidth=4;
    if(prop==='gag-fog' || prop==='gag-coffee') {
      // The operator recoils from the actual nozzle, not a generic marker.
      const fog=prop==='gag-fog';
      for(let i=0;i<5;i++){
        const p=Math.max(0,progress-i*.09);
        ctx.fillStyle=fog ? 'rgba(196,143,254,.64)' : 'rgba(254,238,207,.7)';
        ctx.strokeStyle=fog ? 'rgba(238,197,255,.82)' : 'rgba(255,248,225,.92)';
        ctx.lineWidth=3;
        ctx.beginPath();
        ctx.arc(-p*(fog?125:36)+18*Math.sin(i*3.8),-p*(45+i*19)+18*Math.cos(i*2.2),p*(fog?46:30),0,Math.PI*2);
        ctx.fill();ctx.stroke();
      }
    } else if(prop==='gag-jar' || prop==='gag-bingo' || prop==='gag-crayons') {
      for(let i=0;i<3;i++){
        ctx.save();
        ctx.translate((i-1)*64*progress,-(46+i%2*25)*Math.sin(Math.PI*u)-14*u);
        ctx.rotate((i-1)*u*1.7);ctx.fillStyle=prop==='gag-jar' ? '#ffd051' : ['#f75544','#3ab1d2','#ffcf44'][i];
        ctx.beginPath();
        if(prop==='gag-crayons'){
          ctx.moveTo(-6,16);ctx.lineTo(-6,-11);ctx.lineTo(0,-23);ctx.lineTo(6,-11);ctx.lineTo(6,16);ctx.closePath();
        }else ctx.ellipse(0,0,12,prop==='gag-jar'?7:12,0,0,2*Math.PI);
        ctx.fill();ctx.stroke();ctx.fillStyle='#fff9ce';ctx.fillRect(-5,-4,6,3);ctx.restore();
      }
    } else {
      for(const angle of [-1.13,-.4,.3]){
        ctx.save();ctx.rotate(angle);
        const distance=26+progress*35;
        ctx.beginPath();ctx.moveTo(distance,0);ctx.lineTo(distance+34,-9);ctx.lineTo(distance+35,4);ctx.closePath();
        ctx.fillStyle='#ffdb56';ctx.fill();ctx.stroke();ctx.restore();
      }
    }
    ctx.restore();
  }
  // The actors and props live on different scales. Project the contact into
  // the 444px cel before posing the shoulder, wrist and whatever is in hand.
  function inspect(ctx,rig,actor,prop,t,change) {
    const target=WalkScenes[room]?.[prop];
    if(!target) return false;
    const nick=actor.id==='nik', gag=prop.startsWith('gag-');
    const unit=444/(20.4*WalkModel.depth(actor.y));
    const x=222+(target[0]-actor.x)*unit*actor.facing;
    const y=417+(target[1]-actor.y)*unit*9/16;
    const high=y<50;
    const start=change || .09;
    const wind=Math.sin(Math.PI*ease((t-change)/(change ? .12 : .23)));
    const extend=ease((t-start)/(.54-start));
    const release=ease((t-.61)/.36);
    const look=extend-release;
    const hit=Math.sin(Math.PI*ease((t-.57)/.37));
    const low=!high && y>95;
    const pull=gag ? hit : 0;
    const tilt=low ? .112 : high ? -.116 : .022;
    const squeak=nick && prop==='gag-squeak';
    const lean=tilt*look-.065*wind-(squeak ? .34 : nick ? .18 : .12)*pull;
    const squat=9*wind+look*(low ? 9 : 1)-pull*(squeak ? 18 : 8);
    const sX=nick?248:259, sY=nick?182:211;
    const waist=nick?274:290;
    const shoulderX=215+(sX-215)*Math.cos(lean)-(sY-waist)*Math.sin(lean);
    const shoulderY=waist+squat+(sX-215)*Math.sin(lean)+(sY-waist)*Math.cos(lean);
    function cel(frame,clip) {
      ctx.save();
      if(clip)ctx.clip(typeof clip==='string'?new Path2D(clip):clip);
      ctx.drawImage(rig.sheet,(frame%4)*443.5,frame<4?0:443.5,443.5,443.5,0,0,444,444);
      ctx.restore();
    }
    // Both heels stay down while the shoulders load and recoil.
    cel(4,nick ? 'M190 261H262V321H444V444H0V322H155L166 311Q197 317 191 286Z' : 'M161 275H284V321H444V444H0V321H161Z');
    if(nick) {
      // Point along the sightline at high or distant evidence. For things in
      // reach, finish with the index finger exactly on the painted contact.
      const dx=x-shoulderX, dy=y-shoulderY;
      const aim=Math.max(-1.08,Math.min(.46,Math.atan2(dy,dx)));
      const length=Math.max(128,Math.min(191,Math.hypot(dx,dy)));
      const angle=1.34*(1-look)+aim*look-.34*pull+.075*wind;
      const extension=128+(length-128)*look;
      ctx.save();
      ctx.translate(shoulderX,shoulderY);ctx.rotate(angle);
      ctx.scale(extension/174,1);ctx.rotate(.20);ctx.translate(-248,-182);
      cel(6,'M243 157L280 151L298 141L310 112H444V224H243Z');
      ctx.restore();
    } else {
      // David examines a real patch of the painting through his glass. Move
      // the glass in an arc from the hip, then track the object in his palm.
      const softness=gag ? 1 : .58;
      const read=extend-softness*release;
      const cx=318+read*(Math.min(433,Math.max(360,x))-318)-pull*12;
      const cy=246+read*(Math.min(180,Math.max(70,y))-246)-44*Math.sin(Math.PI*read)-pull*35;
      const wristX=cx-26,wristY=cy+57;
      const elbowX=shoulderX+(wristX-shoulderX)*.53-19*read;
      const elbowY=shoulderY+(wristY-shoulderY)*.47+36*read;
      for(const [width,color] of [[51,'#131321'],[43,'#24283e'],[27,'#303449']]) {
        ctx.beginPath(); ctx.moveTo(shoulderX,shoulderY);ctx.lineTo(elbowX,elbowY);ctx.lineTo(wristX,wristY);
        ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
      }
      ctx.save();ctx.translate(cx,cy);
      for(const [width,color] of [[21,'#161827'],[13,'#b46d37'],[5,'#efbd66']]) {
        ctx.beginPath();ctx.moveTo(-12,33);ctx.lineTo(-35,78);
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
      }
      const bg=world.querySelector('.scene-bg');
      ctx.save();
      ctx.beginPath();ctx.arc(0,0,41,0,Math.PI*2);ctx.clip();
      if(bg?.naturalWidth) {
        const px=bg.naturalWidth/100, py=bg.naturalHeight/100;
        const centerX=actor.x+(cx-222)*actor.facing/unit;
        const centerY=actor.y+(cy-417)*16/9/unit;
        const w=48/unit, h=w*16/9;
        ctx.save();ctx.scale(actor.facing,1);
        ctx.drawImage(bg,(centerX-w/2)*px,(centerY-h/2)*py,w*px,h*py,-42,-42,84,84);
        ctx.restore();
      }
      ctx.fillStyle='#afe6f853';ctx.fillRect(-42,-42,84,84);ctx.restore();
      for(const [width,color] of [[13,'#191724'],[6,'#e1a64e']]) {
        ctx.beginPath();ctx.arc(0,0,41,0,Math.PI*2);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
      }
      ctx.beginPath();ctx.arc(0,0,30,3.55,4.57);ctx.strokeStyle='#fff9ec';ctx.lineWidth=6;ctx.stroke();
      ctx.restore();
      ctx.save();ctx.translate(wristX-314,wristY-264);
      cel(0,'M294 236H354V303H287V260Z');
      ctx.restore();
    }
    ctx.save();ctx.translate(215,waist+squat);ctx.rotate(lean);
    ctx.translate(-215,-(nick ? 284 : 298));
    // The microphone and vest lag behind the torso on the snap back.
    if(nick) {
      ctx.fillStyle='#282937';ctx.strokeStyle='#171621';ctx.lineWidth=5;
      const bag=new Path2D('M182 170Q135 149 122 192Q108 230 123 264Q133 279 184 272Z');
      ctx.fill(bag);ctx.stroke(bag);
    }
    cel(0,rig.torso);
    if(pull>.38) {
      // Blink into the surprise, then snap the eyes open again.
      ctx.strokeStyle='#3f1912';ctx.lineWidth=4;
      for(const [eyeX,eyeY,r] of nick ? [[231,112,15],[269,111,9]] : [[249,120,15],[292,119,9]]) {
        ctx.beginPath();ctx.ellipse(eyeX,eyeY,r+1,10,0,0,2*Math.PI);
        ctx.fillStyle=nick ? '#ffa97a' : '#f0aa77';ctx.fill();
        ctx.beginPath();ctx.moveTo(eyeX-r,eyeY-4);ctx.lineTo(eyeX+r*.8,eyeY+3);ctx.lineTo(eyeX-r,eyeY+6);ctx.stroke();
      }
    }
    ctx.translate(169,202);ctx.rotate(.22-.34*look+.58*pull+.17*wind);ctx.translate(-169,-202);
    cel(0,rig.arm);ctx.restore();
    if(gag) accent(ctx,prop,x,y,t);
    return true;
  }
  function reach(actor, pose, t, turning, prop) {
    const rig = rigFor(actor); if (!rig.sheet.naturalWidth) return false;
    const ctx = drawingSurface(actor); if (!ctx) return false;
    const nick=actor.id==='nik';
    const paper = !nick && pose===5 && prop==='receipts';
    const change=turning ? (paper ? .22 : pose===7 ? .48 : .32) : 0;
    if(t<change) {
      pivotCel(ctx,rig.sheet,t/change,nick);
      return true;
    }
    if(!paper && pose!==7 && (nick || pose!==6) && inspect(ctx,rig,actor,prop,t,change)) return true;
    const dip = Math.sin(Math.PI*Math.min(1,t/.30));
    const lift = ease((t-.22)/(paper ? .26 : .35)), settle=ease((t-.57)/.32);
    function draw(frame) {
      ctx.drawImage(rig.sheet,(frame-4)*443.5,443.5,443.5,443.5,0,0,444,444);
    }
    // Keep both soles on the floor through the turn. The head rises as the
    // weight transfers, followed by the arm and the document.
    ctx.save();
    ctx.translate(222,417);
    ctx.scale(1-.032*dip,1-.045*dip);
    ctx.rotate(.032*dip);
    ctx.translate(-222,-417);
    if (t<.22 || pose===7) {
      draw(t<.22?4:pose);
      ctx.restore();
      return true;
    }
    const shoulderX=nick ? 248 : 261, shoulderY=nick ? 184 : 214;
    const sleeve = nick
      ? 'M241 167L264 158L300 140L313 115H444V232H242Z'
      : pose===6 ? 'M255 172L277 167L304 169L319 142H444V253H252Z'
        : 'M258 199L291 205L320 204L338 156H444V270H255Z';
    const body = nick
      ? 'M0 0H319V124L289 160L262 164L245 228L245 261L264 284H0Z'
      : pose===6 ? 'M0 0H297V126L255 170L258 286H0Z'
        : 'M0 0H330V154L283 199L266 200L258 286H0Z';
    const contact=lift-ease((t-.52)/.33);
    const glance=Math.sin(Math.PI*ease((t-.76)/.24));
    const recoil=paper ? ease((t-.78)/.09) : 0;
    // Anticipate the weight of the page, come up through the hips and catch
    // on the back heel as the amount registers. The grip is unchanged at .48.
    const sink=paper ? 13*Math.sin(Math.PI*ease((t-.21)/.25))-9*Math.sin(Math.PI*ease((t-.78)/.18)) : 0;
    const shift=paper ? 28*contact-11*glance : 0;
    const lean= -.13*(1-lift) + (paper ? .11*contact-.105*glance-.068*recoil : .048*Math.sin(Math.PI*settle));
    const rotation=(nick ? 1.0 : .82)*(1-lift) - (paper ? .85*contact+.26*glance : .19*Math.sin(Math.PI*settle));
    // The far sleeve is painted first. Its pivot stays tucked under the
    // vest or hoodie as the detective reaches out, then checks the find.
    ctx.save();
    ctx.translate(207+shift,283+sink); ctx.rotate(lean); ctx.translate(-207,-283);
    ctx.save();
    if (paper && contact>0) {
      // Raise the shoulder just enough for the fingers to clear the desk edge.
      ctx.fillStyle='#242940';ctx.strokeStyle='#141620';ctx.lineWidth=4;
      ctx.beginPath();ctx.ellipse(265,207,20,24,0,0,2*Math.PI);ctx.fill();ctx.stroke();
      ctx.translate(5*contact-shift,-23*contact);
    }
    ctx.translate(shoulderX,shoulderY);ctx.rotate(rotation);ctx.translate(-shoulderX,-shoulderY);
    ctx.clip(new Path2D(sleeve));
    if (paper) {
      // The slip stays on the desk until the thumb arrives, then shares
      // the exact rotation and position of the hand for the whole lift.
      const grabbed = t>=.48;
      set.classList.toggle('notice-lift',grabbed);
      if (grabbed) {
        ctx.save();ctx.translate(324,237);
        // The fingers pivot around the lower edge as the slip rolls upright.
        // Preserve its world angle through the wrist swing so the top edge
        // clears the desk before it tilts back toward David.
        const upright=ease((t-.48)/.34);
        ctx.rotate(-rotation-lean-.16*glance);
        const top= -17-65*upright, inset=-14+33*upright;
        ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(inset,top);ctx.lineTo(inset+59,top);ctx.lineTo(55,0);ctx.closePath();
        ctx.fillStyle='#fff5d7';ctx.strokeStyle='#321e16';ctx.lineWidth=4;ctx.fill();ctx.stroke();
        ctx.fillStyle='#a97845';
        for (let i=0;i<4;i++) {
          const row=.82-.165*i;
          ctx.fillRect(7+inset*row,top*row,i===3 ? 24 : 42,2.5*upright);
        }
        ctx.restore();
      }
      ctx.clip(new Path2D('M0 0H307V205L327 208L341 216L339 227L325 228L322 240H360V444H0Z'));
    }
    draw(pose);
    ctx.restore();
    ctx.clip(new Path2D(body));
    draw(pose);
    if (recoil && rig.reaction?.naturalWidth) {
      ctx.globalAlpha = Math.min(1,recoil*2);
      ctx.drawImage(rig.reaction,0,0,444,444);
    }
    ctx.restore();
    // Carry the hips forward over the bent knee while both soles stay
    // planted. The sleeve compensates above to keep the grip on the page.
    ctx.save();
    ctx.translate(0,417);
    ctx.transform(1,0,-shift/138,1-sink/138,0,0);
    ctx.translate(0,-417);
    ctx.beginPath();ctx.rect(0,279,444,165);ctx.clip();draw(pose);ctx.restore();
    ctx.restore();

    return true;
  }
  return { render, react, stride, scan, reach, turn };
})();
