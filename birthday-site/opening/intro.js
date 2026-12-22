const node = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scene = node('#scene'), reading = node('#reading'), envelope = node('#envelope');
const state = name => document.body.dataset.state = name;

document.body.style.setProperty('--wing',opening.wingMs+'ms');
function replaceArt(url,selector) {
  if (!url) return;
  const img = new Image();
  img.onload=()=>node(selector).replaceWith(img);
  img.alt=''; img.style.cssText='width:100%;display:block'; img.src=url;
}
replaceArt(opening.doveImage,'.bird-art');
replaceArt(opening.envelopeImage,'.mail svg');
async function play(el,frames,ms,easing='ease-in-out') {
  const animation=el.animate(frames,{duration:reduced.matches?0:ms,easing,fill:'forwards'});
  try { await animation.finished; } catch { /* Skip interrupted this stage. */ }
}
function ready(){
  state('letter-ready');envelope.disabled=false;
  node('h1').style.opacity=1;
}
async function intro(){
  const cover = node('.cover-shot');
  const image = cover.querySelector('img');
  await image.decode().catch(()=>{});
  await new Promise(resolve=>setTimeout(resolve,opening.coverHoldMs));
  const print = node('.cover-print');
  // Match the lip of the upper bowl in the photograph to the drawn bowl.
  // Start the illustration in the photograph's coordinate space, then ease back.
  const plate = node('.plate');
  const box = print.getBoundingClientRect();
  const target = plate.getBoundingClientRect();
  const zoom = (.75*box.width) / (.4325*target.width);
  const dx = box.left + .30*box.width - (target.left + target.width*.5);
  const dy = box.top + .13*box.height - (target.top + target.height*.49);
  const aligned='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale('+zoom+')';
  plate.style.transform=aligned;
  const wait = ms => new Promise(resolve=>setTimeout(resolve,reduced.matches?0:ms));
  // Keep the registered rim stationary through the blend, then ease into the wide shot.
  const background = (async()=>{
    await play(cover,[{opacity:1},{opacity:0}],opening.dissolveMs);
    cover.hidden=true;
    await play(plate,[{transform:aligned},{transform:'translate(-50%,-50%) scale(1)'}],opening.pullbackMs,'cubic-bezier(.36,0,.24,1)');
  })();
  await wait(opening.dissolveMs*2/3);
  state('dove-flying');
  const distance=Math.min(1,innerWidth/760);
  await play(node('.courier'),opening.flight.map(({x,y,scale,angle,opacity,offset})=>({
    transform:'translate('+x*distance+'px,'+y*distance+'px) rotate('+angle+'deg) scale('+scale+')',opacity,...(offset?{offset}:{})
  })),opening.flightMs,'cubic-bezier(.33,0,.21,1)');
  state('dove-landed');
  node('.courier').style.transform='translateY(8px) scale(.94)';
  await Promise.all([background,
    play(node('.body-bob'),[{transform:'translateY(0)'},{transform:'translateY(2px) scaleY(.98)',offset:.37},{transform:'none'}],opening.settleMs),
    play(node('.mail'),[{transform:getComputedStyle(node('.mail')).transform},{transform:'rotate(-4deg)',offset:.45},{transform:'rotate(1.5deg)',offset:.8},{transform:'rotate(0deg)'}],opening.settleMs+170)
  ]);
  await play(node('h1'),[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],opening.letteringMs);
  ready();
}
// A ragged expanding hole exposes the real typeset letter under a paper overlay.
function burnPaper(paper, clientX, clientY){
  const canvas=node('#burn'), ctx=canvas.getContext('2d');
  canvas.hidden=false;
  const bounds=canvas.getBoundingClientRect();
  canvas.width=Math.round(bounds.width*Math.min(devicePixelRatio,2));
  canvas.height=Math.round(bounds.height*Math.min(devicePixelRatio,2));
  const sx=canvas.width/bounds.width, sy=canvas.height/bounds.height;
  const rect=paper.getBoundingClientRect();
  const imageX=(rect.left-bounds.left)*sx, imageY=(rect.top-bounds.top)*sy;
  const u=(clientX-rect.left)/rect.width, v=(clientY-rect.top)/rect.height;
  const w=canvas.width,h=canvas.height,cx=imageX+u*rect.width*sx,cy=imageY+v*rect.height*sy;
  const maxRadius=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy))*1.12;
  canvas.hidden=false;
  return new Promise(resolve=>{
    const start=performance.now();
    function draw(now){
      const t=Math.min(1,(now-start)/(reduced.matches?160:opening.burnMs));
      ctx.globalCompositeOperation='source-over';
      ctx.clearRect(0,0,w,h);
      ctx.fillStyle='#fcf9f4';ctx.fillRect(0,0,w,h);
      ctx.drawImage(paper,imageX,imageY,rect.width*sx,rect.height*sy);
      if(reduced.matches){canvas.style.opacity=1-t;}
      else{
        const rim=new Path2D();
        for(let i=0;i<=240;i++){
          const a=i*Math.PI/120;
          const rough=1+.033*Math.sin(7*a+t)+.028*Math.cos(13*a)+.018*Math.sin(41*a-t)+.011*Math.sin(77*a);
          const r=(1+maxRadius*Math.pow(t,.95))*rough;
          const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
          if(i)rim.lineTo(x,y);else rim.moveTo(x,y);
        }
        rim.closePath();
        ctx.strokeStyle='#875635';ctx.shadowColor='#d69855';ctx.shadowBlur=9;ctx.lineWidth=8;ctx.stroke(rim);ctx.shadowBlur=0;
        ctx.lineWidth=3;ctx.strokeStyle='#efb168';ctx.stroke(rim);
        ctx.globalCompositeOperation='destination-out';ctx.fill(rim);
        ctx.globalCompositeOperation='source-over';
        for(let j=0;j<28;j++){
          const a=j*2.4,r=maxRadius*Math.pow(t,.95)*(.91+.03*Math.sin(j));
          ctx.fillStyle='rgba(85,64,56,.32)';ctx.fillRect(cx+Math.cos(a)*r,cy+Math.sin(a)*r-8*Math.sin(t*7+j),2,3);
        }
      }
      if(t<1)requestAnimationFrame(draw);else{canvas.hidden=true;resolve();}
    }
    draw(start);
  });
}
envelope.addEventListener('click',async event=>{
  event.stopPropagation();
  if(document.body.dataset.state!=='letter-ready')return;
  state('opening-photo');envelope.disabled=true;
  const layer=node('#letter-ritual'), mail=node('#opened-mail');
  await mail.querySelector('img').decode();
  layer.hidden=false;
  await ritualFade(layer);
  scene.hidden=true;mail.disabled=false;mail.focus({preventScroll:true});
  state('opened-photo');
});
async function ritualFade(layer){
  await layer.animate([{opacity:0},{opacity:1}],{duration:reduced.matches?180:750,easing:'ease-in-out'}).finished;
}
node('#opened-mail').addEventListener('click',async()=>{
  if(document.body.dataset.state!=='opened-photo')return;
  state('paper-ready');
  node('#opened-mail').disabled=true;
  const paper=node('#scroll-art');
  paper.src='opening/from-paper.png';
  await paper.decode();
  node('#scroll-layer').hidden=false;
  await ritualFade(node('#scroll-layer'));
  node('#opened-mail').hidden=true;
  node('#ignite').hidden=false;
  await ritualFade(node('#ignite'));
  node('#ignite').focus({preventScroll:true});
});
node('#ignite').addEventListener('click',async event=>{
  if(document.body.dataset.state!=='paper-ready')return;
  state('burning');
  const target=event.currentTarget.getBoundingClientRect();
  const x=event.detail?event.clientX:target.left+target.width/2;
  const y=event.detail?event.clientY:target.top+target.height/2;
  node('#ignite').hidden=true;
  reading.hidden=false;reading.inert=true;
  const paper=node('#scroll-art');
  siteSound.cue('shortEnvelope');
  const burning=burnPaper(paper,x,y);
  node('#letter-ritual').hidden=true;
  await burning;
  reading.inert=false;state('letter-revealed');reading.tabIndex=-1;reading.focus({preventScroll:true});
});
intro();

// Advance only from the fully revealed letter. Dragging or selecting text is reading.
let tapStart = null;
let dragged = false;
function enterMemories() {
  if (document.body.dataset.state === 'letter-revealed') {
    siteSound.cue('album');
    siteSound.navigate('memory-preview.html');
  }
}
document.addEventListener('pointerdown', event => {
  tapStart = event.isPrimary && event.button === 0 &&
    document.body.dataset.state === 'letter-revealed' ? [event.clientX, event.clientY] : null;
  dragged = false;
});
document.addEventListener('pointermove', event => {
  if (tapStart && Math.hypot(event.clientX - tapStart[0], event.clientY - tapStart[1]) > 9) dragged = true;
});
document.addEventListener('pointercancel', () => { tapStart = null; });
document.addEventListener('click', () => {
  if (tapStart && !dragged && !window.getSelection()?.toString()) enterMemories();
  tapStart = null;
});
reading.setAttribute('aria-label','完整祝福信。轻点画面或按回车进入回忆');
reading.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.repeat) enterMemories();
});
