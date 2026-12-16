(() => {
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  if(!AudioEngine||!('PointerEvent' in window))return;
  const buttons=[
    'button:not([disabled])','input[type="button"]:not([disabled])','input[type="submit"]:not([disabled])',
    '[role="button"]:not([aria-disabled="true"])','a.btn-w','a.btn','a.portfolio-cv-link',
    'a.otot-card','.project-card','.ag-work a','a.project-preview-btn','a.nav-menu-link-w'
  ].join(',');
  const languages='[data-lang-switch] button[data-lang]',views='[data-fav-view]';
  // The UN sidebar uses "mouse"; its changing timeline numbers use "numbers".
  const base='https://projects.elkanodata.com/WIP/unhq-space/audio/';
  const buffers=new Map(),pending=new Map(),failed=new Set();
  let engine,last=-Infinity,playing,timelineFallback;
  let hovered=null,mouse=null,recheck=0,late=0;
  // The recordings open with about a tenth of a second of silence. Skipping it lets the
  // tick land with the hover, before a quick move to the next card could cut it off.
  function skipSilence(data){
    const samples=data.getChannelData(0);
    let peak=0;
    for(const value of samples)peak=Math.max(peak,Math.abs(value));
    const first=samples.findIndex(value=>Math.abs(value)>peak*.05);
    return {data,from:Math.max(0,first/data.sampleRate-.004)};
  }
  function load(name){
    if(buffers.has(name))return Promise.resolve(buffers.get(name));
    if(pending.has(name))return pending.get(name);
    const request=fetch(base+name+'.mp3',{credentials:'omit',referrerPolicy:'no-referrer'})
      .then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer();})
      .then(bytes=>engine.decodeAudioData(bytes))
      .then(data=>{const sound=skipSilence(data);buffers.set(name,sound);return sound;})
      .catch(()=>{failed.add(name);return null;}).finally(()=>pending.delete(name));
    pending.set(name,request);
    return request;
  }
  function unlock(){
    if(document.hidden)return false;
    if(!engine){try{engine=new AudioEngine();}catch{return false;}}
    if(engine.state!=='running')engine.resume().catch(()=>{});
    return true;
  }
  function play(sound,volume=.15){
    if(!sound||document.hidden||engine?.state!=='running')return;
    const now=engine.currentTime;
    if(now-last<.1)return;
    last=now;
    if(playing){try{playing.stop();}catch{}}
    const cue=engine.createBufferSource(),gain=engine.createGain();
    cue.buffer=sound.data;
    gain.gain.value=volume;
    cue.connect(gain);gain.connect(engine.destination);
    cue.onended=()=>{cue.disconnect();gain.disconnect();if(playing===cue)playing=null;};
    playing=cue;cue.start(0,sound.from);
  }
  function fallbackTimelineTick() {
    if (timelineFallback) return timelineFallback;
    const rate = engine.sampleRate;
    const length = Math.ceil(rate * .065);
    const data = engine.createBuffer(1, length, rate);
    const samples = data.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const time = i / rate;
      const envelope = Math.min(1, time / .002) * Math.exp(-time * 90);
      const phase = 2 * Math.PI * (1350 * time - 4500 * time * time);
      samples[i] = envelope * (.65 * Math.sin(phase) + .23 * Math.sin(phase * 2.04));
    }
    return timelineFallback = { data, from: 0 };
  }
  function soundTarget(node){
    const button=node instanceof Element?node.closest(buttons):null;
    return button&&!button.closest('[data-no-hover-sound], [inert], [aria-disabled="true"]')?button:null;
  }
  function tick(){
    if(!hovered||engine?.state!=='running')return;
    const wait=last+.1-engine.currentTime;
    if(wait>0){late=setTimeout(tick,wait*1000);return;}
    const name=hovered.matches(views)?'numbers':'mouse';
    if(!buffers.has(name)&&!failed.has(name)){
      const target=hovered,asked=performance.now();
      load(name).then(()=>{if(hovered===target&&performance.now()-asked<400)tick();});
      return;
    }
    // This recording is much quieter than the other one and the backup tone.
    const sound=buffers.get(name);
    play(sound||fallbackTimelineTick(),sound&&name==='mouse'?.3:.15);
  }
  function enter(target){
    if(target===hovered)return;
    const from=hovered;
    hovered=target;
    clearTimeout(late);
    // Going from a button back to the card around it is not a new hover.
    if(!target||(from&&target.contains(from)))return;
    if(target.matches(languages)){if(engine?.state==='running')load('numbers');return;}
    tick();
  }
  // Smooth scrolling moves the cards by script, and the browser is slow to report which
  // card is now under a resting mouse. Look there directly while the page moves.
  function lookUnderMouse(){
    recheck=0;
    if(mouse&&!document.hidden)enter(soundTarget(document.elementFromPoint(mouse.x,mouse.y)));
  }
  function prepare(e){
    if(!e.isTrusted||!unlock())return;
    load('mouse');
    load('numbers');
  }
  // Browsers keep a page silent until the visitor clicks. A click on an earlier page
  // of this site counts, so wake up at once instead of waiting for another one.
  const cameFromHere=document.referrer.startsWith(location.origin+'/');
  if((cameFromHere||navigator.userActivation?.hasBeenActive)&&unlock())load('mouse');
  document.addEventListener('pointerdown',prepare,{passive:true,capture:true});
  document.addEventListener('keydown',prepare,{capture:true});
  document.addEventListener('click',async e=>{
    const choice=e.target instanceof Element?e.target.closest(languages+','+views):null;
    if(!e.isTrusted||!choice||choice.getAttribute('aria-pressed')==='true'||choice.disabled||!unlock())return;
    const time=performance.now();
    if(engine.state!=='running') {
      try{await engine.resume();}catch{return;}
    }
    if(performance.now()-time<300)play(buffers.get('numbers')||fallbackTimelineTick());
  },true);
  document.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse')mouse={x:e.clientX,y:e.clientY};
  },{passive:true});
  document.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse')return;
    mouse={x:e.clientX,y:e.clientY};
    enter(soundTarget(e.target));
  },{passive:true});
  document.addEventListener('pointerout',e=>{
    if(e.pointerType==='mouse'&&!e.relatedTarget){mouse=null;enter(null);}
  },{passive:true});
  addEventListener('scroll',()=>{
    if(mouse&&!recheck)recheck=setTimeout(lookUnderMouse,80);
  },{passive:true,capture:true});
})();
