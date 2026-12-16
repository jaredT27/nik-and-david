// Hardware-independent browser smoke test. Stub the gamepad and speech
// interfaces only. The rest of the UI and audio graph are the real game.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
    page.setDefaultTimeout(35000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      window.pad={connected:true,mapping:'standard',buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0,0,0]};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]});
      window.lines=[];window.canceled=0;
      Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text;}}});
      Object.defineProperty(window,'speechSynthesis',{value:{
        getVoices:()=>[{lang:'en-GB',localService:false},...['One','Two','Three'].map(name=>({lang:'en-GB',name,localService:true}))],
        speak:v=>window.lines.push([v.voice.name,v.pitch,v.text]),
        cancel:()=>window.canceled++,addEventListener(){}
      }});
    });
    const button=id=>page.evaluate(async i=>{
      for(const pressed of [true,false]) {
        window.pad.buttons[i].pressed=pressed;
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      }
    },id);
    const visible=s=>page.locator(s).first().waitFor({state:'visible'});
    const focus=()=>page.evaluate(()=>document.activeElement.id);
    await page.goto(process.argv[2]||'http://127.0.0.1:4173/');
    await button(15);
    assert.equal(await focus(),'startButton');
    await button(0);
    await visible('[data-walk-scene=hq]');
    await button(5);
    assert.equal(await page.getAttribute('#agentDavid','aria-pressed'),'true');
    await button(4);
    await button(2);
    await visible('#boardOverlay');
    await button(1);
    await button(3);
    await visible('#wireOverlay');
    await button(6);
    assert.ok(await page.locator('[data-voice]').evaluate(b=>document.activeElement===b));
    await button(0);
    await button(1);
    await page.click('[data-item-id=hotline]');
    await visible('#dialogueBox');
    await button(0);
    const lines=await page.evaluate(()=>window.lines);
    assert.deepEqual(lines.map(line=>line[0]),['Two','Three','Two']);
    assert.notEqual(lines[1][1],lines[2][1]);
    await button(0);
    await visible('[data-walk-scene=daycare]');
    assert.ok(await page.evaluate(()=>window.canceled>=3));
    await page.evaluate(()=>{toggleMute();CastAudio.say('Nick','Muted');});
    assert.ok(await page.evaluate(()=>window.lines.every(l=>l[2]!=='Muted')));
    assert.deepEqual(errors,[]);
    console.log('Gamepad navigation, partner change, board, radio, dialogue and installed-only voice selection, cancellation and mute passed with simulated devices.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
