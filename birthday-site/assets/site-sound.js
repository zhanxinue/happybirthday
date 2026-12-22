// All chapters share the same mute preference. The original gesture continues
// through the page unless the visitor actually pressed the sound control.
(() => {
  const key='linbao.sound.muted';
  const button=document.createElement('button');
  button.type='button'; button.className='site-sound';
  button.style.cssText='position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));z-index:2100;border:1px solid #967f6659;border-radius:50%;background:#fff8eadb;color:#544737;width:44px;height:44px;padding:10px;margin:0;display:grid;place-items:center';
  document.body.append(button);
  let muted=false;
  const assetURL=document.currentScript.src;
  const prelude=document.querySelector('#envelope') && window.parent===window
    ? new Audio(new URL('ditto-intro.m4a',assetURL)) : null;
  let inOpening=Boolean(prelude);
  function startPrelude(){
    if(inOpening && !muted && prelude.paused)prelude.play().catch(()=>{});
  }
  const media=new Set();
  function refresh(){
    try{muted=localStorage.getItem(key)==='true'}catch{}
    button.title=muted?'取消静音':'静音';
    button.setAttribute('aria-label',button.title);
    button.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+ (muted?'<path d="m16 9 6 6m0-6-6 6"/>':'<path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>')+'</svg>';
    for(const el of media) el.muted=muted;
  }
  button.addEventListener('click',e=>{
    e.stopPropagation();
    muted=!muted;
    try{localStorage.setItem(key,String(muted))}catch{}
    refresh();
    if(!muted)startPrelude();
  });
  window.addEventListener('pageshow',refresh);
  window.addEventListener('storage',e=>{if(e.key===key)refresh()});
  refresh();
  const embedded = window.parent !== window && window.name === 'linbao-story';
  const cues = {
    envelope: [13.985, 26.72, 19.56],
    shortEnvelope: [14.985, 26.72, 19.56],
    album: [28.53, 99.88, 71.22],
    past: [100.8, 108.49, 101.33],
    ocean: [108.53, 185.3, 122.24]
  };
  let frame, section, desiredStart;
  const soundtrack = embedded ? null : new Audio(new URL('ditto-site.m4a',document.currentScript.src));
  function seek(time){
    desiredStart=time;
    if(soundtrack.readyState>=1){soundtrack.currentTime=time;desiredStart=undefined}
  }
  if(soundtrack){
    media.add(soundtrack); soundtrack.muted=muted;
    soundtrack.preload='auto';
    soundtrack.addEventListener('loadedmetadata',()=>{if(desiredStart!==undefined)seek(desiredStart)});
    soundtrack.addEventListener('timeupdate',()=>{
      if(section && soundtrack.currentTime>=cues[section][1])seek(cues[section][2]);
    });
    soundtrack.addEventListener('ended',()=>{
      if(section){seek(cues[section][2]);soundtrack.play().catch(()=>{})}
    });
  }
  function cue(name){
    if(!Object.hasOwn(cues,name))return;
    if(embedded){parent.postMessage({linbaoCue:name},'*');return}
    if(inOpening){inOpening=false;prelude.pause();refresh()}
    if(section!==name){section=name;seek(cues[name][0])}
    soundtrack.play().catch(()=>{});
  }
  function navigate(url){
    if(embedded){location.assign(url);return}
    if(frame)return;
    frame=document.createElement('iframe');
    frame.name='linbao-story';frame.title='生日故事';frame.allow='autoplay';
    frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;background:#ebe4d5;z-index:2090';
    frame.src=url;
    for(const item of document.querySelectorAll('main,#reading,#scene'))item.inert=true;
    document.body.append(frame);document.documentElement.style.overflow='hidden';frame.focus();
  }
  if(embedded)button.remove();
  window.addEventListener('message',e=>{
    if(frame && e.source===frame.contentWindow && e.data?.linbaoCue)cue(e.data.linbaoCue);
  });
  // Direct chapter previews get their own player on the first real gesture.
  const preview = document.querySelector('#point')?'past':
    document.querySelector('#question')?'ocean':document.querySelector('.mount')?'album':null;
  if(!embedded && preview)document.addEventListener('click',e=>{
    if(e.target.closest('.site-sound')||section)return;
    cue(preview);
  },true);
  function clickCue(){
    if(muted)return;
    try{
      const audio=new (window.AudioContext||window.webkitAudioContext)();
      const oscillator=audio.createOscillator(),gain=audio.createGain();
      oscillator.frequency.value=720;
      gain.gain.setValueAtTime(.04,audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.1);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(); oscillator.stop(audio.currentTime+.11);
    }catch{}
  }
  window.siteSound={cue,navigate,clickCue};
  if(prelude){
    prelude.loop=true;prelude.muted=muted;media.add(prelude);
    startPrelude();
    window.addEventListener('pageshow',startPrelude);
    document.addEventListener('WeixinJSBridgeReady',startPrelude);
    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden)startPrelude();
    });
    document.addEventListener('click',e=>{
      if(inOpening && prelude.paused && !e.target.closest('.site-sound'))startPrelude();
    },true);
  }
})();
