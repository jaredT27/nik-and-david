/* Puzzle gates derive from filed evidence, so pre-upgrade saves stay compatible. */
const AdventureModel = (() => {
  const puzzles = {
    charity: { id:'ledger', prerequisite:'boat', title:'Follow the donation.', tool:'Ledger Lens',
      lead:'The boat receipt supplies the vendor number. Compare it with the donation ledger.',
      source:['BOAT RECEIPT','Vendor MV-204 · Marina Vista','Sport boat · $118,000'],
      record:['DONATION LEDGER','MV-204 · “Kennel enrichment”','Transfer · $118,000'],
      question:'What did this donation actually pay for?',
      options:['Veterinary care','A sport boat','Dog food'], answer:1,
      success:'Same vendor, same amount. “Kennel enrichment” has a propeller.',
      retry:'Compare the vendor number and amount on both documents. The category label is the cover story.' },
    seniors: { id:'attendance', prerequisite:'medicare', title:'A very familiar guest list.', tool:'Roster Reader',
      lead:'Collect the billing forms, then compare them with Carl’s attendance clipboard.',
      source:['DAILY MEAL CLAIM','100 meals · identical entries','Same batch submitted every day'],
      record:['ATTENDANCE LOG','Blanche Devereaux · Dorothy Zbornak','Rose Nylund · same three signatures'],
      question:'Which finding contradicts the claim?',
      options:['A copied TV cast stands in for real diners','The handwriting is unusually neat','Lunch could have been served early'], answer:0,
      success:'A hundred meals, three sitcom characters, and a copy machine doing all the eating.',
      retry:'Compare the claimed diners with the names on the log. Neat handwriting does not establish that anyone ate here.' },
    finale: { id:'money-monitor', prerequisite:'master-ledger', title:'One account. Three fronts.', tool:'Trace the accounts',
      lead:'Read the master ledger first. Its beneficiary code identifies the destination account.',
      source:['MASTER LEDGER','Beneficiary SW-001','Swindlah Holdings · controlling owner'],
      record:['LIVE TRANSFER ROUTES','Daycare → SW-001 · Charity → SW-001','Senior meals → SW-001'],
      question:'Who owns the account behind all three fronts?',
      options:['Community services · CS-010','Office supplies · OS-100','Swindlah Holdings · SW-001'], answer:2,
      success:'All three deposits went to Swindlah Holdings. Some screensaver.',
      retry:'Match the destination code on all three transfer routes with the master ledger.' }
  };
  Object.assign(puzzles.charity, {
    instruction:'Drag a thread between matching pins, or click one pin on each document. Find both links.',
    marks:{source:[{id:'boat-vendor',label:'Vendor',value:'MV-204'},{id:'boat-amount',label:'Total paid',value:'$118,000'}],
      record:[{id:'kennel',label:'Puppy classes',value:'MV-240'},{id:'ledger-amount',label:'Wire transfer',value:'$118,000'},
        {id:'bait',label:'Training grant',value:'$11,800'},{id:'ledger-vendor',label:'Transfer to',value:'MV-204'}]},
    links:[['boat-vendor','ledger-vendor'],['boat-amount','ledger-amount']]
  });
  Object.assign(puzzles.seniors, {
    instruction:'Drag Tuesday’s sheet over Monday’s or use the arrows. Can you line up every pen stroke?',
    source:['DAILY MEAL CLAIM','100 diners · verified attendance','Fresh signatures · no copied entries'],
    record:['ATTENDANCE LOG','Only three names: Blanche, Dorothy & Rose','Same three signatures copied every day'],
    marks:{source:[{id:'hundred',label:'100 verified diners'},{id:'fresh',label:'Fresh signatures every day'}],record:[{id:'neat',label:'Very neat handwriting'},{id:'three',label:'Only three names listed'},{id:'copied',label:'Identical signatures, every day'}]},
    links:[['hundred','three'],['fresh','copied']]
  });
  Object.assign(puzzles.finale, {
    instruction:'Turn the dials to trace all three deposits to the code on the ledger slip.',
    source:['TRANSFER ROUTES','Three businesses. Three transfers.','One suspiciously familiar destination.'],
    record:['MASTER LEDGER','SW-001 · Swindlah Holdings','CS-010 · Community services / OS-100 · Office supplies'],
    marks:{source:[{id:'daycare-route',label:'Daycare → SW-001'},{id:'charity-route',label:'Charity → SW-001'},{id:'senior-route',label:'Senior meals → SW-001'}],record:[{id:'office',label:'OS-100 · Office supplies'},{id:'sw-daycare',label:'SW-001 · Daycare deposits'},{id:'community',label:'CS-010 · Community services'},{id:'sw-charity',label:'SW-001 · Charity deposits'},{id:'sw-seniors',label:'SW-001 · Senior meal deposits'}]},
    links:[['daycare-route','sw-daycare'],['charity-route','sw-charity'],['senior-route','sw-seniors']]
  });
  function connects(puzzle,source,record){return puzzle.links.some(([a,b])=>a===source&&b===record);}
  function gate(scene, id, found, agent) {
    const p=puzzles[scene];
    if (!p || p.id!==id || found.has(id)) return 'pass';
    if (agent!=='david') return 'agent';
    if (!found.has(p.prerequisite)) return 'prerequisite';
    return 'puzzle';
  }
  // Only store facts and mechanical positions. Every solved state is derived.
  function normalizeLabs(raw = {}) {
    const labs = {};
    if (Array.isArray(raw?.charity)) {
      labs.charity = puzzles.charity.links.map(([id]) => id).filter(id => raw.charity.includes(id));
    }
    if (raw?.seniors && ['x','y'].every(key => Number.isInteger(raw.seniors[key]) && Math.abs(raw.seniors[key]) <= 3)) {
      labs.seniors = {x:raw.seniors.x, y:raw.seniors.y};
    }
    if (Array.isArray(raw?.finale) && raw.finale.length === 9 &&
      Array.from(raw.finale).every(n => Number.isInteger(n) && n >= 0 && n < 4)) {
      labs.finale = [...raw.finale];
    }
    return labs;
  }
  function moveTracing(pos, dx, dy) {
    const shift = n => Math.max(-3, Math.min(3, Math.round(n)));
    return {x:shift(pos.x + dx), y:shift(pos.y + dy)};
  }
  // Clockwise bit order makes a quarter turn a one-bit circular shift.
  const directions = [
    {name:'up', bit:1, opposite:4, delta:-3},
    {name:'right', bit:2, opposite:8, delta:1},
    {name:'down', bit:4, opposite:1, delta:3},
    {name:'left', bit:8, opposite:2, delta:-1}
  ];
  const relayShape = [3,3,3,11,3,11,10,10,3];
  const relayStart = [1,1,3,3,3,0,1,0,1];
  const relayGuide = [2,1,2,0,3,1,0,0,3];

  function rotateRelay(turns, index, delta=1) {
    return turns.map((n,i) => i === index ? (n+delta+4)%4 : n);
  }
  function ports(turns) {
    return relayShape.map((shape,i) => ((shape << turns[i]) | (shape >> (4-turns[i]))) & 15);
  }
  function trace(turns) {
    const masks = ports(turns);
    // Follow paths from each left-hand edge. Only reciprocal ports connect.
    const live = new Set(), verified = new Set(), sources = [], decoys = new Set();
    for (const start of [0,3,6]) {
      if (!(masks[start] & 8)) continue;
      const reached = new Set([start]);
      for (const i of reached) {
        for (const {bit,opposite,delta} of directions) {
          if (!(masks[i] & bit)) continue;
          if (bit === 8 && i%3 === 0 || bit === 2 && i%3 === 2) continue;
          if (masks[i+delta] & opposite) reached.add(i+delta);
        }
      }
      for (const i of reached) live.add(i);
      for (const i of [2,8]) if (reached.has(i) && (masks[i] & 2)) decoys.add(i);
      if (reached.has(5) && (masks[5] & 2)) {
        sources.push(start);
        for (const i of reached) verified.add(i);
      }
    }
    return {masks,live,verified,sources,decoys,solved:sources.length === 3 && decoys.size === 0};
  }
  function relayHint(turns) {
    const now = ports(turns), goal = ports(relayGuide);
    const index = [0,3,4,1,2,5,6,7,8].find(i => now[i] !== goal[i]);
    if (index === undefined || trace(turns).solved) return null;
    const steps = ((relayGuide[index] - turns[index] + 4) % 4) % (relayShape[index] === 10 ? 2 : 4);
    return {index,steps};
  }
  return {puzzles,gate,connects,normalizeLabs,moveTracing,directions,relayStart,rotateRelay,trace,relayHint};
})();
if (typeof module !== 'undefined') module.exports=AdventureModel;
