// Shared across the album, letter, opening and gift. Distances and sizes in px.
const petalStyle = {
  pink:'#e9aab5', edge:'#f6d6d7', white:'#fffdf4',
  cursorSize:21, size:[13,23], count:[4,7], distance:[18,49],
  rotation:[-68,80], duration:[680,1140], idleDelay:450
};
(() => {
  const pick = ([low,high]) => low+Math.random()*(high-low);
  const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <defs><linearGradient id="p" x2=".8" y2="1"><stop stop-color="${petalStyle.white}" stop-opacity=".64"/><stop offset=".45" stop-color="${petalStyle.edge}" stop-opacity=".85"/><stop offset="1" stop-color="${petalStyle.pink}"/></linearGradient></defs>
  <path d="M6 6Q9 2 14 5Q16 7 18 4Q23 1 26 7C31 16 24 25 13 29Q11 25 7 22C2 17 2 11 6 6Z" fill="url(#p)" stroke="#c7939e" stroke-opacity=".44" stroke-width=".65"/>
  <path d="M13 27Q18 17 24 10M13 26Q13 15 9 10M15 23Q20 19 23 18" fill="none" stroke="#ba788c" stroke-opacity=".33" stroke-width=".55"/>
  <path d="M5.8 12Q6 6 10 6.6M18 7Q22 3 24 7" fill="none" stroke="white" stroke-opacity=".85" stroke-width="1.1" stroke-linecap="round"/></svg>`;
  document.documentElement.style.setProperty('--petal-art','url("data:image/svg+xml,'+encodeURIComponent(art)+'")');
  function make(className) {
    const el=document.createElement('i');
    el.className=className;
    el.setAttribute('aria-hidden','true');
    document.body.append(el);
    return el;
  }
  const follower=make('petal-follow');
  follower.style.width=follower.style.height=petalStyle.cursorSize+'px';
  let idle;
  function hide(){ follower.style.opacity='0'; }
  document.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||event.target.closest('input,textarea,[contenteditable=true]')){hide();return;}
    follower.style.left=event.clientX+'px'; follower.style.top=event.clientY+'px';
    follower.style.opacity='.96';
    clearTimeout(idle);idle=setTimeout(hide,petalStyle.idleDelay);
  });
  document.documentElement.addEventListener('pointerleave',hide);
  window.addEventListener('blur',hide);
  document.addEventListener('pointerdown',event=>{
    if(event.button!==0||!event.isPrimary)return;
    if(event.pointerType!=='mouse')hide();
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.matches('.reduced,.paused');
    const count=Math.floor(pick([petalStyle.count[0],petalStyle.count[1]+1]));
    for(let i=0;i<count;i++){
      const el=make('petal-mark');
      const angle=(i+Math.random()*.65)*2*Math.PI/count;
      const reach=still?9:pick(petalStyle.distance);
      const x=Math.cos(angle)*reach,y=Math.sin(angle)*reach;
      const size=pick(petalStyle.size);
      el.style.width=el.style.height=size+'px';
      el.style.left=event.clientX+'px';el.style.top=event.clientY+'px';
      const rotate=pick(petalStyle.rotation);
      const pose=(dx,dy,r)=>'translate(-50%,-50%) translate('+dx+'px,'+dy+'px) rotate('+r+'deg)';
      const flight=el.animate([
        {transform:pose(still?x:0,still?y:0,rotate/2),opacity:.65},
        {transform:pose(x*.74,y*.75,still?rotate/2:rotate*.8),opacity:.8,offset:.55},
        {transform:pose(x,y+(still?0:8),still?rotate/2:rotate),opacity:0}
      ],{duration:pick(petalStyle.duration),easing:'ease-out'});
      flight.onfinish=()=>el.remove();
    }
  },true);
})();
