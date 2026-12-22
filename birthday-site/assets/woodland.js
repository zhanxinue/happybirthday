// Each visible layer shares the same composition, including at narrow widths.
const garden = document.querySelector('.garden');
const texture = new Image();
const layers = {};
for (const name of ['distance', 'water', 'canopy', 'bank']) {
  const layer = document.createElement('canvas');
  layer.className = 'paint-' + name;
  garden.append(layer);
  layers[name] = layer;
}
const sheet = document.createElement('canvas');
const mediaMotion = matchMedia('(prefers-reduced-motion: reduce)');
let waterTime = 0;
let previousFrame = 0;
let animation = 0;

function renderLandscape() {
  if (!texture.naturalWidth) return;
  const factor = Math.min(1.4, devicePixelRatio, 1750 / garden.clientWidth);
  const width = Math.round(garden.clientWidth * factor);
  const height = Math.round(garden.clientHeight * factor);
  if (!width || !height) return;
  sheet.width = width;
  sheet.height = height;
  const brush = sheet.getContext('2d');
  // Preserve the centre of the painting; widen its wooded banks on wide screens.
  const centre = Math.min(width * .6, height * .6);
  const margin = (width - centre) / 2;
  const sx = texture.naturalWidth;
  const sy = texture.naturalHeight;
  for (const [source, span, left, size] of [[0,.2,0,margin],[.2,.6,margin,centre],[.8,.2,margin+centre,margin]]) {
    brush.drawImage(texture, sx*source,0,sx*span,sy,left,0,size+.4,height);
  }
  for (const layer of Object.values(layers)) {
    layer.width = width;
    layer.height = height;
    layer.getContext('2d').drawImage(sheet,0,0);
  }
  paintWater();
}
function paintWater() {
  const ctx = layers.water.getContext('2d');
  const {width,height} = sheet;
  if (!width || !height) return;
  const top = Math.floor(height*.635);
  const step = Math.max(2,Math.round(height/240));
  for(let y=top;y<height;y+=step) {
    const depth=(y-top)/(height-top);
    const shift=depth*width*.0027*Math.sin(y/height*87-waterTime*1.25);
    const strip=Math.min(step,height-y);
    ctx.drawImage(sheet,0,y,width,strip,shift,y,width,strip);
  }
}
function tick(now) {
  if (now-previousFrame>=49) {
    waterTime+=Math.min((now-previousFrame)/1000,.1);
    paintWater();
    previousFrame=now;
  }
  animation=requestAnimationFrame(tick);
}
function syncWater() {
  cancelAnimationFrame(animation);
  previousFrame=performance.now();
  if (!document.hidden && !mediaMotion.matches && !document.documentElement.matches('.paused,.reduced')) {
    animation=requestAnimationFrame(tick);
  }
}
texture.onload=()=>{renderLandscape();syncWater();};
texture.src='assets/forest-creek.png';
new ResizeObserver(renderLandscape).observe(garden);
new MutationObserver(syncWater).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
mediaMotion.addEventListener('change',syncWater);
document.addEventListener('visibilitychange',syncWater);
