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
    <path class="timmy-tip" d="M579 284Q564 260 550 256L556 251L532 249L543 267L545 260Q559 262 579 284Z" stroke-linejoin="round" stroke="#35232a" stroke-width="2" fill="#ffda5c"/>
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
    `;
  }

  // Fit the three paper targets to the empty folders in the painting.
  // Updating in place preserves focus when returning from a newly solved scoop.
  function pins() {
    const layer = document.getElementById('hotspotLayer');
    CASES.forEach((file,i) => {
      const record = Inquiry.exhibit(file);
      if (!record) return;
      const {label, signed, lab, credit, headlines} = record;
      let pin = layer.querySelector(`[data-pin-case="${file.id}"]`);
      if (!pin) {
        pin = document.createElement('button');
        pin.type = 'button';
        pin.className = 'case-pin';
        pin.dataset.pinCase = file.id;
        pin.style.left = [19.8,25.9,31][i] + '%';
        pin.style.top = [29.4,28,28.6][i] + '%';
        pin.style.rotate = [-5,1,6][i] + 'deg';
        pin.addEventListener('click',event => {
          event.stopPropagation();
          WalkScene.approach('board', () => openBoard(i), event.detail > 1);
        });
        layer.appendChild(pin);
      }
      const title = [label + ' · ' + credit,...headlines].join(' — ');
      const headline = headlines[0]?.match(/.{1,17}(?:\s|$)/g) || [];
      pin.setAttribute('aria-label','Open ' + file.title + ' evidence. ' + title);
      pin.innerHTML = `<svg viewBox="0 0 58 68" aria-hidden="true">
        <path d="M3 2H55V65L49 62L44 65L39 62L34 65L29 62L23 65L17 62L10 65L3 62Z" fill="${lab?'#fff3c6':'#c8ede1'}" stroke="#4a2818" stroke-width="2"/>
        <text text-anchor="middle" x="29" y="17" fill="#222238" font-size="9" font-weight="900">${label}</text>
        <path d="M9 21h40M9 27h29m3 0h8M9 33h24m6 0h10M9 39h20M9 55h40" stroke="${lab?'#593da2':'#507a80'}" stroke-width="2"/>
        ${signed ? '<path d="M8 52Q27 20 18 48T31 43Q24 55 40 45L48 47M10 56L50 49" stroke="#133175" stroke-width="2.4" fill="none"/>' :
          '<g transform="translate(29 45) rotate(-13)"><rect x="-20" y="-7" width="40" height="15" fill="#fff0aa" stroke="#b43219" stroke-width="2"/><text y="4" text-anchor="middle" font-size="10" font-weight="900" fill="#af2610">FILED</text></g>'}
        ${headlines.length ? `<g transform="translate(0 6) rotate(9 26 20)">
          <path fill="#fffbee" stroke="#3c2a22" d="M0 2H57V37H0Z"/>
          <text x="28" y="13" font-size="11" text-anchor="middle" font-family="Georgia" fill="#161623" font-weight="900">Herald</text>
          <path d="M4 16H53" stroke="#20242c"/>
          ${headline.map((row,j)=>`<text x="28" y="${22+j*6}" font-size="5.5" text-anchor="middle" font-weight="900" fill="#181a20">${row.trim()}</text>`).join('')}
        </g>` : ''}
        <circle cx="28" cy="5" r="4" fill="#d82d1c" stroke="#481712" stroke-width="2"/>
      </svg><span>${title}</span>`;
    });
  }

  function entryway(){
    return `<g transform="translate(486 181)" stroke="#351d29" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-44 42H44V154H-44Z" fill="#4f2d3e"/>
      <path d="M-39 44H38V148H-39Z" fill="#ffcf78"/>
      <path d="M-37 48H36V126L-37 111Z" fill="#ca6741" stroke="none"/>
      <path d="M-32 68H23V104H-32Z" fill="#397475"/>
      <path d="M-16 83H11M-14 87H14" stroke="#ddf5c0" stroke-width="1"/>
      <path d="M-8 142L9 126H26L26 132L14 142Z" stroke="none" fill="#ffedb1"/>
      <g class="classroom-door">
        <path d="M-42 38L-5 39V147L-42 153Z" fill="#318f93"/>
        <path d="M-37 51H-10V95L-37 97Z" fill="#85c7d5"/>
        <path d="M-36 71L-24 52H-15L-36 82ZM-36 91L-11 57V62L-36 96Z" fill="#dbf2da" stroke="none"/>
        <path d="M-37 105L-11 104V141L-37 145Z" fill="#267780"/>
        <path d="M-34 108L-14 107M-34 112V140" stroke="#63b0ae" fill="none"/>
        <rect x="-16" y="85" width="8" height="19" rx="4" fill="#ffa735"/>
        <path d="M-13 88V96" stroke="#fff3ae"/>
      </g>
      <path d="M6 42H42V154H6Z" fill="#33949a"/>
      <path d="M12 52H36V96H12Z" fill="#80bfcd"/>
      <path d="M13 63L21 53H32L13 78ZM13 87L35 57V62L13 92Z" fill="#dff4ef" stroke="none"/>
      <path d="M12 104H36V147H12Z" fill="#287882"/>
      <path d="M15 108H34M15 113V142" fill="none" stroke="#63b0ae"/>
      <rect x="8" y="85" width="8" height="19" rx="4" fill="#ffa735"/>
      <path d="M11 88V96" stroke="#fff3ae"/>
      <path d="M-53 148L45 150L51 155H-59Z" fill="#eea455"/>
      <path d="M-49 39L-49 149H-42V41M49 39V149H42V41" fill="#f7bb39"/>
      <path d="M-51 39L-60 20L-46 0H46L60 20L51 39Z" fill="#762630"/>
      ${repeat(7,i=>`<path d="M${i*13-45.5} 1L${i*13-32.5} 1L${i*17-42.5} 20Q${i*17-50} 30 ${i*17-59.5} 20Z" fill="${i%2?'#fff1b4':'#f04f2d'}"/>`)}
      <path d="M-45 2H45" stroke="#ffbf65"/>
      <g transform="translate(-55 27)"><g class="school-bell">
        <circle r="4" cy="23" fill="#d88222"/>
        <path fill="#ffb024" d="M-5 3Q-6 -4 1 -4Q6 -3 5 4Q10 5 10 12L14 20Q0 26 -14 20L-10 12Q-10 4 -5 3Z"/>
        <path d="M-9 16L-6 8M-5 18H9" stroke="#fff4a1" fill="none" stroke-width="2.4"/>
      </g></g>
    </g>`;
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
      ${leaves('#b6c744')}${entryway()}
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
      <g transform="translate(548 350)" stroke="#281622" stroke-width="2" stroke-linejoin="round">
        <rect x="-25" y="-18" width="50" height="36" rx="4" fill="#2c2032"/>
        <g class="speaker-grille">
          <rect x="-24" y="-18" width="48" height="36" rx="4" fill="#918477"/>
          <path d="M-17 -10H17M-17 -5H17M-17 0H17M-17 5H17M-17 10H17" stroke-width="3"/>
          <circle cx="-20" cy="-14" r="2" fill="#edd2a3"/>
        </g>
        <g class="bark-caption">
          <path d="M-63 -77H45Q53 -77 53 -69V-46Q53 -39 45 -39H8L-3 -21L-8 -39H-63Q-71 -39 -71 -46V-69Q-71 -77 -63 -77Z" fill="#ffe897"/>
          <text x="-9" y="-51" font-size="20" font-family="sans-serif" font-weight="1000" text-anchor="middle" stroke="none" fill="#5a2421">WOOF!</text>
          <path d="M-34 -16Q-45 0 -34 16M-40 -21Q-56 0 -40 21M34 -16Q45 0 34 16M40 -21Q56 0 40 21" fill="none" stroke="#ffe474" stroke-width="3"/>
        </g>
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

  // Give each room one curious object with an unmistakable silhouette.
  // They're all optional observations. The evidence layers remain untouched.
  const shelf = {
    hq: () => `<g transform="translate(885 212)" class="curiosity">
      <ellipse cy="23" rx="26" ry="5" fill="#2c151b" opacity=".55" stroke="none"/>
      <g class="pot reveal-prop">
        <path fill="none" stroke-width="6" d="M12 -5Q36 -8 27 9Q25 14 16 14"/>
        <path fill="none" stroke="#f25a34" stroke-width="2.5" d="M12 -5Q36 -8 27 9Q25 14 16 14"/>
        <path fill="#c8edf3" d="M-15 -10H14Q22 3 18 16Q16 22 0 21Q-28 24 -15 -10Z"/>
        <path fill="#51241d" d="M-16 -2Q-7 1 0 -2Q7 -6 16 -2Q24 20 3 19Q-22 21 -16 -2Z"/>
        <path fill="#d9431c" d="M-22 -12L14 -13L16 -6H-16Z"/>
        <path fill="#f36c2c" d="M-16 16Q0 20 18 16V20Q2 25 -16 21Z"/>
        <path fill="none" stroke="#fffcdd" stroke-width="2.4" d="M-10 -4Q-14 3 -12 9"/>
        <path fill="#ffd956" d="M3 -1L-3 8H2L-1 14L9 5H4L8 -1Z" stroke="#6a2a15" stroke-width=".7"/>
      </g></g>`,
    daycare: () => `<g class="curiosity" transform="translate(679 313)">
      <ellipse cx="-7" cy="1" rx="35" ry="4" fill="#6f2b14" opacity=".55" stroke="none"/>
      <g class="wax-box reveal-prop">
        <path d="M-26 -28L-20 -34H24L27 -25L23 0L-20 1Z" fill="#cf6522"/>
        ${['#128ec8','#7d60c9','#7eba40','#ffcf26','#ec4334'].map((color,i)=>`<g transform="translate(${[-17,17,-8,9,1][i]} -29) rotate(${[-17,16,-7,10,1][i]})">
          <g class="wax-stick" style="animation-delay:${-i*1.04}s">
            <path d="M-6 5V${i===4?-22:-13}L-2 ${i===4?-36:-24}H2L6 ${i===4?-22:-13}V5Z" fill="${color}"/>
            <path d="M-6 -11H6M-6 -8H6M-6 0H6" fill="none" stroke-width="1.6"/>
            <path d="M-3 -13V${i===4?-21:-15}" fill="none" stroke="#fffde1" stroke-width="1.6"/>
          </g></g>`).join('')}
        <path d="M-26 -28L-8 -29Q1 -22 10 -29H26L23 0L-23 1Z" fill="#ffcd38"/>
        <path d="M-24 -20L23 -14L23 -6L-24 -12Z" fill="#f07e21" stroke="none"/>
        <path d="M-22 -26V-4" fill="none" stroke="#fff3ac"/>
        <ellipse rx="13" ry="11" cy="-14" fill="#1380ad"/>
        <path d="M0 -22L3 -17L9 -17L4 -12L6 -6L0 -9L-6 -6L-4 -12L-9 -17L-3 -17Z" fill="#fff6b1" stroke-width="1.1"/>
      </g></g>`,
    charity: () => `<g transform="translate(647 315)" class="curiosity">
      <ellipse cy="1" rx="31" ry="4" fill="#6f2b14" opacity=".46" stroke="none"/>
      <g class="gift-jar reveal-prop">
        <path d="M-18 -41H18Q24 -38 24 -30V-5Q24 2 14 1H-14Q-24 1 -24 -5V-31Q-24 -39 -18 -41Z" fill="#92b6b9"/>
        ${repeat(5,i=>`<g transform="translate(${-13+i*6} ${-7-i%2*3}) rotate(${i*13-16}) scale(.33)">${coinArt()}</g>`)}
        <path d="M-20 -32Q1 -28 19 -32V-12Q0 -7 -20 -12Z" fill="#fff2c8"/>
        <path d="M-18 -38Q-23 -28 -20 -6M20 -22V-12" fill="none" stroke="white"/>
        <ellipse rx="6" ry="4" cy="-18" fill="#bd4930" stroke-width="1.4"/>
        ${repeat(4,i=>`<ellipse cx="${-8+i*5.3}" cy="${i===0||i===3?-22:-25}" rx="1.9" ry="2.3" fill="#bd4930" stroke-width=".8"/>`)}
        <path fill="#c97418" d="M-20 -45H20V-39Q0 -35 -20 -39Z"/>
        <ellipse rx="20" ry="4.5" cy="-45" fill="#ffda60"/><path d="M-9 -45H10" stroke-width="2.7"/>
        <g transform="translate(1 -54) rotate(13) scale(.65)"><g class="tip-coin">${coinArt()}</g></g>
      </g></g>`,
    seniors: () => `<g transform="translate(350 252)" class="curiosity">
      <g class="dust-ring">
        <path d="M-24 17Q-34 16 -29 2Q-41 -9 -26 -18Q-25 -33 -9 -29Q6 -39 15 -28Q30 -32 29 -15Q41 -11 31 2Q38 15 21 17Z" fill="#ddcfa8" stroke="#957350" stroke-width="1.6"/>
        <path d="M-25 -12Q-17 -22 -9 -18M0 -24Q7 -29 13 -21M19 -8Q29 -7 25 0M-8 6Q3 0 10 8" fill="none" stroke="#fff3c6"/>
        <circle cx="-37" cy="-26" r="3.5" fill="#f7e7b7" stroke="#957350" stroke-width="1.4"/>
        <circle cx="38" cy="-17" r="2.5" fill="#f7e7b7" stroke="#957350" stroke-width="1.4"/>
        <path d="M-33 16L47 16L56 32H-43Z" fill="#a46133"/>
        <ellipse cy="24" rx="29" ry="7" fill="#81421c" stroke="#f6dc9b" stroke-width="4"/>
        ${repeat(12,i => `<circle cx="${(i%6)*11-28}" cy="${i<6?15+i%3:31-i%2}" r="1.3" fill="#ffefc9" stroke="none"/>`)}
      </g>
      <g class="bingo-wheel reveal-prop">
        <circle r="26" fill="#14475e"/>
        ${repeat(9,i=>`<circle cx="${(i%3-1)*13}" cy="${Math.floor(i/3)*10-6}" r="6" fill="${['#f16b37','#ffda45','#68d2cc','#eee6c7'][i%4]}" stroke-width="1.3"/>`)}
        <ellipse cy="0" rx="19" ry="26" fill="none" stroke="#87b5be"/><ellipse rx="10" ry="26" fill="none" stroke="#87b5be"/>
        <path fill="none" stroke="#87b5be" d="M-25 -8Q0 -12 24 -8M-25 6Q0 9 25 6"/>
        <path d="M20 5H32V-9" stroke-width="4" fill="none"/><circle cx="32" cy="-9" r="5" fill="#f8532a"/>
        <circle r="11.5" fill="#ffda45"/><path fill="none" stroke-width="3" d="M0 -6L-5 2H5M2 -4V6"/>
      </g></g>`,
    finale: () => `<g transform="translate(991 345)" class="curiosity">
      <g class="fog-dial reveal-prop">
        <path d="M-9 -6V-27H9V-6" fill="#81606f"/>
        <circle cy="-32" r="17" fill="#efaa40"/>
        <circle cy="-32" r="13" fill="#ffe9b6"/>
        <path d="M4 -42Q10 -40 11 -33" fill="none" stroke="#d6463b" stroke-width="4"/>
        <path d="M-10 -32H-8M-6 -39L-5 -37M0 -43V-40" fill="none"/>
        <path class="fog-needle" d="M0 -32L8 -39" fill="none" stroke-width="3" stroke="#a3392d"/>
        <circle cy="-32" r="3" fill="#563635"/>
      </g></g>`
  };
  function coinArt(){
    return '<circle r="13" fill="#ffbf32" stroke-width="3"/><path d="M-8 -5Q-7 -10 0 -10" stroke="#fff8be" fill="none"/><path d="M3 -5Q-4 -6 -4 -3T0 0Q5 0 4 4L-5 5M0 -7V7" stroke="#a15624" fill="none"/>';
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
      Portraits.mount(figure,figure.querySelector('span')?.textContent);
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
        ${definitions}${sets[key]()}<g stroke="#311d20" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${shelf[key]()}</g><rect x="0" y="377" width="1060" height="219" fill="url(#set-shade)"/></svg>`;
      world.insertBefore(set, document.getElementById('hotspotLayer'));
    }
    if (!sets[key]) return;
    stageCast(key);
    if (key === 'hq') pins();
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
      get sheet(){return globalThis.Life?.alternate(actor.id)||sheet;}, reaction:nick ? null : reactionCel(),
      torso: new Path2D(nick
        ? 'M0 0H445V175H279L268 259L262 289L175 283L154 220L150 165H0Z'
        : 'M0 0H445V213H287L283 252V306L171 302L157 270L164 209L144 171H0Z'),
      arm: new Path2D(nick
        ? 'M177 174Q196 175 196 196L169 236L162 278L183 288Q209 308 177 329L97 317L104 282L120 271L124 232Q139 185 177 174Z'
        : 'M169 190Q214 197 184 236L164 254L160 278L168 300L154 325L99 317L107 266Q123 204 169 190Z'),
      shoe: new Path2D(nick
        ? 'M211 379L239 377L270 367L310 387V420H202Z'
        : 'M220 382L250 379L278 375L319 382V420H219Z'),
      frontShoe:new Path2D(nick
        ? 'M130 384L154 376L173 372L195 382L204 404V420H125Z'
        : 'M129 389L147 382L164 377L183 379L204 391V420H128Z'),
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
  function strideBody(ctx,rig,nick,steps,hurry,gait,pose,gesture) {
    // Cut the resting drawing at the collar, cuffs and hem. Reuse its actual
    // hands (including Nick's microphone) through both halves of the stride.
    const art=rig.walkBody ??= {
      idle:new Path2D(nick
        ? 'M0 0H444V307H262V266Q225 281 168 267L168 274C194 269 208 309 173 313L157 308L137 318H0Z'
        : 'M0 0H444V320H280V286L229 286Q207 296 167 286L165 301L152 320H0Z'),
      coat:new Path2D(nick
        ? 'M149 125L185 135L215 154L230 159L241 157L252 146L261 167Q270 183 264 225L268 247L264 266Q226 283 167 266L170 231Q199 152 150 164L142 168Z'
        : 'M149 164L167 148L211 173L228 186L257 183L288 163L296 177L284 193L292 274Q291 295 268 288L230 286Q215 296 166 286L164 267Q165 242 180 220Q195 172 145 181Z'),
      face:new Path2D(nick
        ? 'M115 57Q208 32 305 59V120L268 124Q250 169 218 154L184 136L182 132L157 130L121 124Z'
        : 'M107 0H332V155L285 158Q271 191 225 177L178 151L167 146H107Z'),
      hair:nick && new Path2D('M109 0H311V68L271 71L253 62Q247 78 231 74L233 61L205 61L198 74L156 83L128 74Z'),
      palm:new Path2D(nick
        ? 'M125 264H164L169 269L169 274C189 267 202 285 193 302Q182 319 157 308L109 311L101 266Z'
        : 'M109 272H159L166 280Q172 300 162 304L155 316L95 325Z'),
      fist:new Path2D(nick
        ? 'M304 226Q312 220 316 220H348V275L305 266Q287 251 304 226Z'
        : 'M296 244Q301 238 312 238H348V302L295 285Q283 270 296 244Z')
    };
    function cel(clip,row=1) {
      ctx.save();ctx.clip(clip);
      ctx.drawImage(rig.sheet,0,row*443.5,443.5,443.5,0,0,444,444);
      ctx.restore();
    }
    function ink(d,color,width=4) {
      const path=new Path2D(d);
      ctx.fillStyle=color;ctx.fill(path);
      ctx.strokeStyle='#13121b';ctx.lineWidth=width;ctx.stroke(path);
    }
    const {shift,dip,lean}=pose, drive=gait.drive*(gait.shuffle?.48:1), hip=nick?280:292;
    const phase=(steps+(gait.shuffle?1:0))*Math.PI, turn=Math.cos(phase+.12)*drive;
    const catchUp=Math.cos(2*phase-2.19)*drive, lag=Math.cos(2*phase-.26)*drive;
    ctx.save();
    ctx.translate(222+shift,hip+dip);ctx.rotate(lean);
    // The chest twists first. The chin stays level while the shoulder on
    // the loaded side dips, then follows the recovery a few frames later.
    ctx.transform(1,.027*turn,-.034*turn,1-.021*catchUp,0,0);
    ctx.translate(-222,-hip);
    if (drive<.04 && !gesture) {
      cel(art.idle);ctx.restore();return;
    }
    const uniform=globalThis.Life?.alternate(nick?'nik':'david');
    function arm(far) {
      const side=far?-1:1;
      const sx=(far?(nick?252:274):(nick?162:159))+side*turn*(nick?9:7);
      const sy=(nick?185:204)-side*turn*3+2*catchUp;
      const swing=side*Math.cos(phase-.05), trail=side*Math.cos(phase-.34);
      const rest=far?-.39:nick?.38:.46;
      // Advance the elbow before the wrist. David keeps his fists high
      // and close, Nick lets his mic describe a longer, looser arc.
      const upper=gesture ? (far?gesture.far:gesture.near)[0] : rest+drive*((hurry?.37:.25)-rest-(hurry?.94:nick?.79:.7)*swing);
      const lower=gesture ? (far?gesture.far:gesture.near)[1] : (far?-.18:.06)*(1-drive)+drive*((hurry?-.72:nick?-.3:-.43)-(hurry?.93:nick?.87:.78)*trail);
      const ex=sx-Math.sin(upper)*44,ey=sy+Math.cos(upper)*44;
      const wx=ex-Math.sin(lower)*(nick?41:31),wy=ey+Math.cos(lower)*(nick?41:31);
      function hand() {
        ctx.save();ctx.translate(wx,wy);ctx.rotate(lower+(far?.07:-.055));
        if(nick) ink('M-18 -12Q0 -10 18 -12L18 1L-18 1Z','#acafb7',1.6);
        ctx.rotate((nick?.14:.09)*drive*side*Math.sin(phase-.38));
        if(far) {
          ctx.rotate(1.42);ctx.translate(nick?-302:-296,nick?-244:-265);
          cel(art.fist,0);
        } else {
          ctx.translate(nick?-144:-136,nick?-265:-273);cel(art.palm);
        }
        ctx.restore();
      }
      if(far) hand();
      const middle=(upper+lower)/2, r=nick?20:25, w=r-1-(far?2:0);
      // One continuous, shaded sleeve so the bent elbow never opens up.
      const a=r*Math.cos(middle),b=r*Math.sin(middle);
      const shade=ctx.createLinearGradient(ex-a,ey-b,ex+a,ey+b);
      shade.addColorStop(0,nick?(uniform?'#0f5b70':'#999eaa'):'#1c2031');
      shade.addColorStop(.53,nick?(uniform?'#23899b':far?'#adb0ba':'#c3c6cc'):(far?'#262a40':'#30354a'));
      shade.addColorStop(1,nick?(uniform?'#145e73':'#aaadb6'):'#222537');
      ctx.beginPath();ctx.arc(sx,sy,r,upper+Math.PI,upper+2*Math.PI);
      for(const s of [1,-1]){
        const x=ex+s*a,y=ey+s*b;
        const wx1=wx+s*w*Math.cos(lower),wy1=wy+s*w*Math.sin(lower);
        if(s===1) {
          ctx.quadraticCurveTo(x+17*Math.sin(middle),y-17*Math.cos(middle),x,y);
          ctx.quadraticCurveTo(x-13*Math.sin(middle),y+13*Math.cos(middle),wx1,wy1);
        } else {
          ctx.lineTo(wx1,wy1);
          ctx.quadraticCurveTo(x-13*Math.sin(middle),y+13*Math.cos(middle),x,y);
          ctx.quadraticCurveTo(x+17*Math.sin(middle),y-17*Math.cos(middle),sx-r*Math.cos(upper),sy-r*Math.sin(upper));
        }
      }
      ctx.closePath();ctx.fillStyle=shade;ctx.fill();ctx.lineWidth=4.5;ctx.strokeStyle='#14131d';ctx.stroke();
      ctx.save();ctx.translate(ex,ey);ctx.rotate(middle);
      ctx.beginPath();ctx.moveTo(r-2,-5);ctx.quadraticCurveTo(r-11,-6,r-16,-10);
      ctx.moveTo(r-2,-2);ctx.quadraticCurveTo(r-6,-2,r-10,1);
      ctx.lineWidth=2.4;ctx.strokeStyle=nick?'#74798a66':'#0a0c1555';ctx.stroke();ctx.restore();
      if(!far) hand();
    }
    ctx.save();
    // The far hand passes behind the hip on the backswing.
    ctx.globalCompositeOperation='destination-over';
    arm(true);
    ctx.restore();
    ctx.save();
    if(nick) {
      ctx.save();ctx.translate(157,162+4*catchUp);ctx.rotate(.095*turn+.065*lag);ctx.translate(-157,-162);
      ink('M165 154Q123 149 117 198Q104 251 137 261L182 266L185 173Z','#282932');
      ink('M145 162Q116 169 119 230Q124 205 145 162Z','#40404a',2);
      ctx.restore();
      ink('M159 152Q208 168 245 157L261 262Q214 279 164 264Z',uniform?'#175a70':'#9ca0aa');
      ink('M148 166Q160 148 184 166Q208 200 168 240Q140 255 148 166Z','#2a2a32');
      ink('M164 114L249 122L250 157L232 165L179 147Z','#c77650');
    } else {
      // The quilted hem follows the shoulders a fraction later.
      ctx.translate(220,170);ctx.transform(1,.028*lag,0,1+.023*catchUp,0,0);ctx.translate(-220,-170);
      ink('M149 178L172 165L262 178L284 277Q245 295 164 286Q146 214 149 178Z',uniform?'#ba721b':'#991e20');
      ink('M173 129L276 146Q281 191 225 188L170 164Z','#bc714c');
    }
    cel(art.coat);
    ctx.restore();
    arm(false);
    ctx.save();
    const neck=nick?144:164;
    ctx.translate(218+(nick?7:4)*drive-2*turn,neck+(nick?3:4)*catchUp-2*lag);
    ctx.rotate(gesture ? gesture.tip : -lean*.61-.03*turn+(nick?.045:.032)*catchUp);
    ctx.translate(-218,-neck);
    cel(art.face);
    if(gesture) expression(ctx,nick,gesture);
    if(nick) {
      ctx.translate(207,68+3*catchUp);ctx.rotate(.046*lag);ctx.translate(-207,-68);
      cel(art.hair);
    }
    if(gesture?.dazed)aftermath(ctx,nick,gesture);
    ctx.restore();
    ctx.restore();
  }
  // The same neck, cuffs and planted ankles also take the reaction acting.
  function expression(ctx,nick,{blink,dy=0,dx=1,surprise=0,dazed=0,impact=0}) {
    ctx.save();
    const skin=nick?'#ffb681':'#f3b37f', ink='#30140f';
    for (const [x,y,r] of nick ? [[215,97,13],[253,97,9]] : [[235,108,13],[279,108,9]]) {
      ctx.save();ctx.translate(x,y);
      ctx.beginPath();ctx.ellipse(0,0,r+2,11,0,0,2*Math.PI);
      ctx.fillStyle=skin;ctx.fill();
      if(blink){
        ctx.beginPath();ctx.moveTo(-r,-3);ctx.lineTo(r,1);ctx.lineTo(-r,6);
        ctx.lineWidth=4;ctx.strokeStyle=ink;ctx.stroke();
      }else{
        ctx.beginPath();ctx.ellipse(0,0,r,8.4+surprise*2,0,0,2*Math.PI);
        ctx.fillStyle='#fffdf6';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=ink;ctx.stroke();ctx.clip();
        ctx.translate(dx*r*.38+dazed*Math.cos(impact*11)*4,dy*4+dazed*Math.sin(impact*11)*3);
        ctx.scale(1-.39*dazed,1-.38*dazed);
        ctx.beginPath();ctx.ellipse(0,0,r*.59,8.4,0,0,Math.PI*2);
        ctx.fillStyle=nick?'#307eb1':'#533932';ctx.fill();
        ctx.beginPath();ctx.ellipse(1,-1,r*.39,5.6,0,0,Math.PI*2);ctx.fillStyle='#15111b';ctx.fill();
        ctx.beginPath();ctx.arc(3,-4,2.4,0,Math.PI*2);ctx.fillStyle='white';ctx.fill();
      }
      ctx.restore();
    }
    if(surprise>.35) {
      ctx.translate(nick?231:250,nick?126:149);
      ctx.fillStyle=skin;ctx.beginPath();ctx.ellipse(0,0,21,7,0,0,2*Math.PI);ctx.fill();
      ctx.rotate(-.17*dazed);
      ctx.beginPath();ctx.ellipse(0,1,9+3*dazed,11*surprise-5*dazed,0,0,Math.PI*2);
      ctx.fillStyle='#5f1920';ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.stroke();ctx.clip();
      ctx.fillStyle='#ee7163';ctx.beginPath();ctx.ellipse(0,11,9,5,0,0,2*Math.PI);ctx.fill();
    }
    ctx.restore();
  }
  function poseActor(actor,pose,gesture) {
    const rig=rigFor(actor);
    if(!rig.sheet.naturalWidth) return false;
    const ctx=drawingSurface(actor); if(!ctx) return false;
    const nick=actor.id==='nik';
    legs(ctx,rig,nick,pose,WalkModel.turnFeet(1,nick),ease(pose.dip/35));
    strideBody(ctx,rig,nick,0,false,{drive:0},pose,gesture);
    return true;
  }
  function perform(actor,amount,t,blink,duck,impact=0,prop='') {
    // The head follows the chest, the elbows lag, then the knees take the
    // weight. Keep the second pose alive until we actually cut to dialogue.
    const nick=actor.id==='nik', watch=Math.sin(t*Math.PI);
    const land=duck?0:impact;
    const fold=ease((land-.08)/.21)-ease((land-.31)/.31);
    const load=ease(land/.14);
    const dazed=ease((land-.23)/.15);
    const settle=load-ease((land-.36)/.43);
    const bend=duck?amount:fold;
    const lag=duck?amount:ease((land-.055)/.14)-ease((land-.46)/.39);
    const weight=prop==='cabinet'||prop==='candy'?1.12:1;
    const pose={
      shift:-11*bend+(duck?0:16*amount)-6*dazed,
      dip:duck?53*bend:weight*(42*fold+13*load+3*settle)-4*watch,
      lean:duck?.43*amount-.084*impact:-.49*amount+.24*fold-.105*dazed-.045*watch
    };
    const lift=watch*.24+lag*.9;
    const gesture={
      near:[(nick?.38:.46)+lift*.68-.36*bend, .06-lift*(duck?1.88:1.36)-.29*dazed],
      far:[-.39-lift*.8-.32*fold, -.18-lift*(duck?1.91:2.27)-.51*dazed],
      tip:duck?.32*amount-.28*impact:-.18*amount+.21*fold-.08*watch+.29*dazed,
      blink,dy:-watch+.32*fold-.3*dazed,dx:duck?1-2*impact:1-t,
      surprise:duck?Math.min(1,watch*1.8+amount):Math.min(1,watch*1.8+Math.max(0,t-.76)*3+load),
      dazed,impact:land,hat:prop==='cabinet'&&!duck
    };
    return poseActor(actor,pose,gesture);
  }
  function aftermath(ctx,nick,{dazed,impact,hat}) {
    if(!dazed)return;
    ctx.save();ctx.translate(218,nick?22:27);
    if(hat) {
      // The loose report jackknifes into a crooked party hat on the rebound.
      ctx.save();ctx.translate(1,13);
      ctx.rotate(-.18+.36*Math.sin(impact*16)*(1-impact));
      ctx.scale(.72+.28*dazed,dazed);
      ctx.lineWidth=4;ctx.strokeStyle='#311f25';
      const paper=new Path2D('M-59 0L-20 -61L38 -51L55 7L-52 12Z');
      ctx.fillStyle='#fff2c3';ctx.fill(paper);ctx.stroke(paper);
      ctx.fillStyle='#d59d68';ctx.fill(new Path2D('M-59 0L-20 -61L-31 3Z'));
      ctx.fillStyle='#ffdc94';const brim=new Path2D('M-58 -5L57 -11L61 6L-54 14Z');
      ctx.fill(brim);ctx.stroke(brim);
      ctx.rotate(.12);
      ctx.strokeStyle='#bf4134';ctx.lineWidth=2.5;
      ctx.strokeRect(-18,-47,50,22);
      ctx.fillStyle='#b83427';ctx.font='900 17px sans-serif';ctx.textAlign='center';
      ctx.fillText('FILE',7,-30);
      ctx.restore();
    }
    // Different size and pace in the far half of the orbit.
    const star=new Path2D('M0 -13L4 -4L14 -4L6 3L9 12L0 7L-8 12L-6 3L-14 -4L-4 -4Z');
    for(let i=0;i<3;i++){
      const phase=i*2*Math.PI/3+impact*7;
      ctx.save();ctx.translate(82*Math.cos(phase),-24+20*Math.sin(phase));
      const size=(1.06+.32*Math.sin(phase))*dazed;
      ctx.scale(size,size);ctx.rotate(phase*2);
      ctx.fillStyle=i===1?'#fffabe':'#ffd948';ctx.strokeStyle='#492620';ctx.lineWidth=3;
      ctx.fill(star);ctx.stroke(star);ctx.restore();
    }
    ctx.restore();
  }
  function stride(actor, steps, hurry, gait) {
    const rig=rigFor(actor);
    if (!rig.sheet.naturalWidth) return false;
    const ctx=drawingSurface(actor); if (!ctx) return false;
    const nick=actor.id==='nik', pose=WalkModel.walkPose(gait,nick,hurry);
    const feet=WalkModel.strideFeet(actor,gait,hurry);
    if (gait.turn!==null) {
      ctx.save();ctx.translate(444,0);ctx.scale(-1,1);
      drawPivot(ctx,rig,nick,gait.turn,true,feet);
      ctx.restore();
      return true;
    }
    // Let the back shoe open out when David or Nick settles into idle.
    feet[0].yaw=gait.drive;
    feet[1].yaw=1;
    legs(ctx,rig,nick,pose,feet,gait.drive);
    strideBody(ctx,rig,nick,steps,hurry,gait,pose);
    return true;
  }

  // The painted shoe and the cloth at its cuff share an ankle joint.
  // A second drawing seen toe-on takes over as the foot turns forward.
  function shoe(ctx,rig,nick,foot) {
    const {x,y,angle,yaw}=foot;
    const side=Math.abs(yaw), profile=side>.43;
    const center=profile ? rig.shoeX : nick ? 166 : 170;
    const top=nick ? 377 : 379;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale((yaw<0?-1:1)*(profile ? .72+.28*side : 1+.25*side),1);
    ctx.translate(-center,-top);
    ctx.clip(profile ? rig.shoe : rig.frontShoe);
    ctx.drawImage(rig.sheet,0,443.5,443.5,443.5,0,0,444,444);
    ctx.restore();
  }

  function legs(ctx,rig,nick,pose,feet,drive) {
    const hip=(nick?280:292)+pose.dip;
    const waist=222+pose.shift;
    // Keep a tight contact shadow at the planted part of each sole and a
    // softer patch directly under the free foot as it clears the pavement.
    for (const foot of feet) {
      const {anchor,ground,lift,angle,yaw}=foot;
      const toe=Math.max(0,angle), heel=Math.max(0,-angle);
      ctx.fillStyle='rgba(29,14,20,'+(.58*Math.exp(-lift/19))+')';
      ctx.beginPath();
      ctx.ellipse(anchor+12*yaw+55*toe-98*heel,ground,Math.max(20,44+6*Math.abs(yaw)-49*toe-64*heel),6.5,0,0,2*Math.PI);
      ctx.fill();
    }
    // The inseam joins both bent legs, even when the coat flies up.
    ctx.fillStyle=rig.denim[1];ctx.strokeStyle='#151823';ctx.lineWidth=5;
    ctx.beginPath();ctx.ellipse(waist-5,hip-4,52,24,pose.lean,0,Math.PI*2);ctx.fill();ctx.stroke();
    function drawLeg(i) {
      const foot=feet[i], sign=i ? 1 : -1;
      const x=waist+sign*(nick?22:24)-5;
      // Bend perpendicular to the thigh-to-ankle line. Shorter projected
      // distances fold at the knee instead of shrinking the whole limb.
      const dx=foot.x-x,dy=foot.y-hip,span=Math.hypot(dx,dy)||1;
      // Ease out of extension over several frames. A hard reach limit makes
      // the knee pop straight as the heel approaches its mark.
      const slack=(nick?65:61)*(1-ease((span-47)/(nick?111:105)));
      const absorb=foot.support ? ease((pose.dip+2)/22) : 0;
      const bend=(drive*(.39+.31*absorb+.38*Math.min(1,foot.lift/32))+
        (1-drive)*(.06+.46*Math.min(1,foot.lift/24)))*slack*foot.yaw;
      const kneeX=x+dx*.5+dy/span*bend;
      const kneeY=hip+dy*.5-dx/span*bend;
      const far=feet[0].yaw<-.5 ? !i : i;
      const [dark,mid,light]=rig.denim;
      const hemX=foot.x-3*Math.sin(foot.angle),hemY=foot.y+1;
      // Ink, denim and the narrow inner seam continue around the knee.
      const stroke=(width,colour,offset=0)=>{
        ctx.strokeStyle=colour;ctx.lineWidth=width;
        ctx.beginPath();ctx.moveTo(x+offset,hip-3);
        ctx.lineTo(kneeX+offset,kneeY);ctx.lineTo(hemX+offset,hemY-8);ctx.stroke();
      };
      stroke(59,'#12131e');stroke(51,far?dark:mid);stroke(38,far?mid:light,4);
      ctx.save();ctx.translate(hemX,hemY);
      ctx.rotate(-Math.atan2(hemX-kneeX,Math.max(16,hemY-kneeY))*.42);
      ctx.fillStyle=far?dark:mid;ctx.lineWidth=4;ctx.strokeStyle='#141723';
      ctx.beginPath();ctx.moveTo(-28,-17);ctx.lineTo(-29,4);
      ctx.quadraticCurveTo(0,10,28,4);ctx.lineTo(26,-14);ctx.fill();ctx.stroke();
      ctx.lineWidth=3;ctx.strokeStyle=far?'#14172993':'#2234518c';
      ctx.beginPath();ctx.moveTo(-20,-6);ctx.quadraticCurveTo(-8,-15,14,-11);ctx.stroke();
      ctx.restore();
      shoe(ctx,rig,nick,foot);
    }
    const near=feet[0].yaw<-.5 ? 1 : 0;
    drawLeg(1-near);drawLeg(near);
  }
  function ease(t) { const u=Math.min(1,Math.max(0,t));return u*u*(3-2*u); }
  // Lead a reversal with the eyes. The head, jacket and planted feet each
  // pass through their own front-facing key.
  function pivotCel(ctx, sheet, t, nick, pose) {
    // Both ends register directly to the idle painting, including the cuffs.
    if((t<=0 && pose.dip===0) || t>=1) {
      cel(nick ? 'M0 0H444V311H271Q261 304 262 290V267Q248 277 167 269L161 269L169 271Q191 270 196 287Q199 312 177 313Q160 311 157 308H0Z'
        : 'M0 0H444V319H298Q277 312 281 299L282 289L270 289L265 285L229 287Q225 295 166 289L163 303Q159 317 135 317H0Z',
        222,0,t<=0 ? -1 : 1,222);
      return;
    }
    const {shift,dip,lean}=pose;
    const hip=nick ? 280 : 292;
    const head=2*ease((t-.085)/(nick ? .455 : .5))-1;
    const chest=2*ease((t-.19)/(nick ? .6 : .65))-1;
    const swing=2*ease((t-.29)/(nick ? .57 : .62))-1;
    const load=ease(t/.21)-ease((t-.21)/.24);
    const settle=ease((t-.36)/.23)-ease((t-.59)/.37);
    const across=1-chest*chest;
    function cel(d, x=0, y=0, scale=1, origin=0, sy=1, oy=0) {
      ctx.save();
      ctx.translate(x,y);ctx.scale(scale,sy);ctx.translate(-origin,-oy);
      ctx.clip(new Path2D(d));
      ctx.drawImage(sheet,0,443.5,443.5,443.5,0,0,444,444);
      ctx.restore();
    }
    ctx.save();ctx.translate(222+shift,hip+dip);ctx.rotate(lean);ctx.translate(-222,-hip);
    const side=chest<0 ? -1 : 1;
    const jacket=nick ? 227 : 247;
    const zip=222+(jacket-222)*chest;
    if(nick) {
      // The pack swings behind the spine. Its straps stay on the shoulders.
      ctx.save();ctx.translate(222-59*swing,4*load);ctx.scale(swing<0 ? -1 : 1,1);ctx.translate(-163,0);
      ctx.fillStyle='#23232e';
      ctx.fill(new Path2D('M148 159Q116 179 116 233Q119 259 127 257L167 250L168 172Z'));
      cel('M93 151H152L156 169Q127 205 121 250L97 250Z');
      ctx.restore();
    }
    function arm(sign,far) {
      const meet=1-swing*swing;
      const angle=nick ? -.53*meet+.09*load+.064*settle : .11*load+.13*settle;
      const anchor=nick ? 161 : 157, shoulder=nick ? 176 : 195;
      const x=222+sign*(nick ? 53.5 : 64)-(nick ? 7.5 : 1)*chest;
      ctx.save();ctx.translate(x,shoulder+sign*3*across-3*settle);
      ctx.rotate(-sign*angle+(nick ? -.092*(chest-swing) : .06*load-.067*settle));
      if(far) {
        const sx=nick ? 268 : 285;
        // Paint the inner sleeve concealed by the jacket in the idle drawing.
        ctx.scale(sign,1);
        ctx.fillStyle=nick ? '#888d99' : '#232639';ctx.strokeStyle='#16151f';ctx.lineWidth=3;
        const inner=new Path2D(nick ? 'M-16 6Q-3 0 3 14L12 66L-12 72Z'
          : 'M-20 0Q2 -11 8 15L19 76L-14 78Z');
        ctx.fill(inner);ctx.stroke(inner);
        cel(nick ? 'M259 175L269 172H307V308H273Q261 304 262 290L260 259Z'
          : 'M285 186H336V319H298Q277 312 281 299L287 280L291 272L291 234Z',
          0,0,1+.46*across,sx,1,shoulder);
      } else {
        ctx.scale(-sign*(1-.42*Math.max(0,sign*chest)),1);ctx.translate(-anchor,-shoulder);
        if(nick) {
          // Draw the microphone once. Both hands converge on it as the wrists turn.
          cel('M122 251Q125 211 149 168Q160 155 175 170Q191 188 169 225L163 264L159 268L122 268Z',
            0,shoulder,1,0,1-.2*meet,shoulder);
          ctx.translate(0,-18*meet);
          if(sign===(swing<0 ? 1 : -1)) cel('M104 268L128 265L160 265L169 271Q191 270 196 287Q199 312 177 313Q160 311 157 308H104Z');
          else cel('M263 265L286 261H298V308H276Q259 305 263 288Z',143,265,-1.24,278,1.04,263);
        } else cel('M93 274Q102 202 149 179Q175 171 183 199Q189 217 167 240L161 273Q173 289 163 303Q159 317 135 317H90Z');
      }
      ctx.restore();
    }
    const narrow=Math.abs(chest)>.62;
    const armBehind=narrow && (!nick || chest<0 || chest>.78);
    const neck=nick ? 147 : 165;
    ctx.fillStyle=nick ? '#cf7953' : '#ae5a39';ctx.strokeStyle='#251620';ctx.lineWidth=4;
    ctx.beginPath();ctx.ellipse(222-8*head,neck-11,nick ? 34 : 42,34,0,0,2*Math.PI);ctx.fill();ctx.stroke();
    ctx.fillStyle=nick ? '#282635' : '#191925';
    ctx.beginPath();ctx.ellipse(222-5*chest,neck+52,nick ? 48 : 67,47,0,0,2*Math.PI);ctx.fill();
    if(armBehind) arm(side,true);
    // The opening moves around the rib cage as the second shoulder comes through.
    for(const sign of [-1,1]) {
      const far=sign===side && narrow;
      const width=(nick ? .8 : .77)-(nick ? .2 : .23)*sign*chest;
      if(far) cel(nick ? 'M226 153L248 148L254 143L266 159L264 229L269 250L263 269Q250 274 226 274Z'
        : 'M246 175L262 175L283 160L292 179L282 195L291 276L284 291L246 286Z',
        zip,0,sign*(1+.61*(1-Math.abs(chest))),jacket);
      else cel(nick ? 'M142 154L157 126L181 129Q199 146 228 152V274Q191 274 165 267L155 252L152 192Z'
        : 'M139 177L166 143L183 143Q211 165 248 176V286L229 286Q225 295 164 289L146 236Z',
        zip,0,-sign*width,jacket);
    }
    arm(-side,false);
    if(!armBehind) arm(side,false);

    // Turn on the neck before the coat follows. Close the lids on the downbeat.
    const yaw=Math.abs(head), dir=head<0 ? -1 : 1;
    const center=nick ? 240 : 261;
    const tuck=ease((t-.1)/.19)-ease((t-.29)/.22);
    const face=222+(center-222)*head;
    ctx.translate(222+7*(head-chest),neck+6*tuck-2*settle);
    ctx.rotate(.065*load-.086*tuck+.052*settle-lean*.56);ctx.translate(-222,-neck);
    const near=nick ? 'M115 0H241V156Q222 159 183 134Q154 135 145 121H115Z'
      : 'M122 0H262V182Q223 182 180 146L153 145H122Z';
    const front=nick ? .75 : .64;
    const broad=front+(1-front)*yaw, thin=front-(nick ? .265 : .36)*yaw;
    const closed=1-ease((yaw-.61)/.26);
    const glance=ease((t-.015)/.12)*(1-ease((t-.205)/.05));
    function temple(scale,far=false) {
      const profile=nick ? 'M239 0H321V116H271Q260 152 239 156Z'
        : 'M260 0H307V153H289Q279 180 260 182Z';
      cel(far ? profile : near,face,0,scale,center);
      if(!closed && !glance) return;
      ctx.save();ctx.translate(face,0);ctx.scale(scale,1);ctx.translate(-center,0);
      const ex=far ? (nick ? 253 : 279) : (nick ? 215 : 235), ey=nick ? 97 : 109;
      ctx.translate(ex,ey);ctx.scale(far ? .66 : 1,1);
      if(glance && closed<1) {
        // Carry the painted iris and its catchlight across the white on the first beat.
        ctx.save();
        ctx.beginPath();ctx.ellipse(0,.8,12.6,nick ? 8.7 : 7.4,0,0,2*Math.PI);
        ctx.fillStyle='#fffaf6';ctx.fill();ctx.clip();
        const iris=nick ? 219 : 241;
        const look=(far ? -1 : 5)-glance*(far ? 4 : 10);
        ctx.drawImage(sheet,iris-7,443.5+ey-9,14,18,look-7,-9,14,18);
        ctx.restore();
      }
      if(!closed) {ctx.restore();return;}
      ctx.fillStyle=nick ? '#ffb883' : '#f5b37c';
      ctx.beginPath();ctx.ellipse(0,0,14.8,10.7,0,0,Math.PI*2);ctx.clip();
      const lid=-10+11*closed;
      ctx.fillRect(-16,-12,32,12+lid);ctx.fillRect(-16,11-11*closed,32,12);
      ctx.beginPath();ctx.moveTo(-12,lid);ctx.quadraticCurveTo(1,lid+5*closed,12,lid);
      ctx.strokeStyle='#321715';ctx.lineWidth=3;ctx.stroke();
      ctx.restore();
    }
    if(yaw>.52) temple(dir*(1+(nick ? .51 : 1.16)*(1-yaw)),true);
    else temple(-dir*thin);
    temple(dir*broad);
    if(yaw<=.52) {
      cel(nick ? 'M230 110Q246 107 251 110L253 121H231Z'
        : 'M248 127L266 119L280 124V141H249Z',face,0,dir*.86,nick ? 241 : 264);
      // Keep one asymmetrical forelock through the front view. Nick's curl trails.
      const curl=nick ? 1-yaw/.52 : 0;
      cel(nick ? 'M191 45L202 1H251L254 53L244 75L224 75L219 65L196 59Z'
        : 'M204 3H267L274 37L266 51L212 49L201 39Z',
        nick ? face-12-3*curl : 222+6*head,-2*curl,1,nick ? 220 : 235);
    }
    ctx.restore();
  }
  function drawPivot(ctx,rig,nick,t,moving,feet) {
    const pose=WalkModel.turnPose(t,nick,moving);
    const flex=Math.max(0,Math.min(1,pose.dip/30));
    if (moving) {
      feet[0].support=t<.52;
      feet[1].support=t>=.52;
    }
    legs(ctx,rig,nick,pose,feet,flex);
    pivotCel(ctx,rig.sheet,t,nick,pose);
  }
  function turn(actor,t,moving=false) {
    const rig=rigFor(actor);
    if(!rig.sheet.naturalWidth) return false;
    const ctx=drawingSurface(actor); if(!ctx) return false;
    const nick=actor.id==='nik';
    drawPivot(ctx,rig,nick,t,moving,WalkModel.turnFeet(t,nick,moving));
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
  function inspect(ctx,rig,actor,prop,t) {
    const target=WalkScenes[room]?.[prop];
    if(!target) return false;
    const nick=actor.id==='nik', gag=prop.startsWith('gag-');
    const unit=444/(20.4*WalkModel.depth(actor.y));
    const x=222+(target[0]-actor.x)*unit*actor.facing;
    const y=417+(target[1]-actor.y)*unit*9/16;
    const high=y<50;
    const start=.09;
    const wind=Math.sin(Math.PI*ease(t/.23));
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
  function reach(actor, pose, t, prop) {
    const rig = rigFor(actor); if (!rig.sheet.naturalWidth) return false;
    const ctx = drawingSurface(actor); if (!ctx) return false;
    const nick=actor.id==='nik';
    const paper = !nick && pose===5 && prop==='receipts';
    if(!paper && pose!==7 && (nick || pose!==6) && inspect(ctx,rig,actor,prop,t)) return true;
    const dip = Math.sin(Math.PI*Math.min(1,t/.30));
    const lift = ease((t-.22)/(paper ? .26 : .35)), settle=ease((t-.57)/.32);
    function draw(frame) {
      ctx.drawImage(rig.sheet,(frame-4)*443.5,443.5,443.5,443.5,0,0,444,444);
    }
    const contact=lift-ease((t-.52)/.33);
    const glance=Math.sin(Math.PI*ease((t-.76)/.24));
    const recoil=paper ? ease((t-.78)/.09) : 0;
    const sink=paper ? 13*Math.sin(Math.PI*ease((t-.21)/.25))-9*Math.sin(Math.PI*ease((t-.78)/.18)) : 0;
    const shift=paper ? 28*contact-11*glance : 0;
    const lean= -.13*(1-lift) + (paper ? .11*contact-.105*glance-.068*recoil : .048*Math.sin(Math.PI*settle));
    // The reaching atlas drawing has a wider stance. Keep the shoes in
    // the final footprint throughout the anticipation, reach and recoil.
    if (paper) {
      legs(ctx,rig,nick,{shift,dip:sink+6*dip,lean},WalkModel.turnFeet(1,nick),0);
    }
    ctx.save();
    ctx.translate(222,417);
    ctx.scale(1-.032*dip,1-.045*dip);
    ctx.rotate(.032*dip);
    ctx.translate(-222,-417);
    if (t<.22 || pose===7) {
      if(paper) ctx.clip(new Path2D('M0 0H444V319H298Q277 312 281 299L282 289L270 289L265 285L229 287Q225 295 166 289L163 303Q159 317 135 317H0Z'));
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
        : 'M0 0H330V154L283 199L266 200L260 281Q255 296 236 292L201 291Q181 296 157 285Q146 295 122 297L108 290H0Z';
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
    if (!paper) {
      ctx.save();ctx.beginPath();ctx.rect(0,279,444,165);ctx.clip();draw(pose);ctx.restore();
    }
    ctx.restore();

    return true;
  }
  return { render, pins, react, stride, scan, reach, turn, perform, poseActor };
})();
