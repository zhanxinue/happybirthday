const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let moving = false;
function read(key, fallback) {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}
function store(key, value) {
  try { localStorage.setItem(key,value); } catch { /* Session edits can still be exported. */ }
}
function noteKey(index) { return 'linbao-memory-' + String(index+1).padStart(2,'0'); }
memories.forEach((entry,index) => { entry.note = read(noteKey(index),entry.note); });
function picture(holder,entry) {
  holder.replaceChildren();
  if (!entry.image) return;
  const img = new Image();
  img.loading = 'lazy';
  img.alt = entry.caption || '回忆照片';
  img.src = entry.image;
  holder.append(img);
  if (entry.secondImage && holder.classList.contains('picture')) {
    const second = new Image();
    second.loading = 'lazy';
    second.alt = '旅途中起来加班';
    second.src = entry.secondImage;
    img.alt = '旅途中熬夜改论文';
    holder.append(second);
  }
}
function render() {
  const entry = memories[current];
  $('.mount').classList.toggle('paired', Boolean(entry.secondImage));
  picture($('.picture'), entry);
  $('.caption').textContent = entry.caption;
  $('textarea').value = entry.note;
  $('textarea').placeholder = $('#edit').checked ? '写下这张照片的回忆…' : '';
  $('#advance').hidden=true;
  for(const [selector, index] of [['.left',current-1],['.right',current+1]]) {
    const edge = $(selector);
    edge.hidden = !memories[index];
    edge.replaceChildren();
    if (!edge.hidden) {
      const slot = document.createElement('span');
      edge.append(slot);
      picture(slot,memories[index]);
    }
  }
}
const quiet = () => systemMotion.matches || $('#reduce').checked || $('#pause').checked;
const flights = new Set();
async function animate(node,frames,ms) {
  if (quiet()) return;
  const motion = node.animate(frames,{duration:ms,easing:'cubic-bezier(.38,0,.22,1)'});
  flights.add(motion);
  try { await motion.finished; } catch {} finally { flights.delete(motion); }
}
async function turn(direction) {
  if (moving || $('.note').hidden || current+direction<0) return;
  moving = true;
  $('#advance').hidden=true;
  await new Promise(resolve=>setTimeout(resolve,300));
  const destination = current+direction;
  if (destination === memories.length) {
    const veil = document.createElement('div');
    veil.className = 'past-arrival';
    document.body.append(veil);
    for (const item of [$('.frame'), $('.note')]) {
      item.style.transition = 'opacity ' + (quiet() ? '100ms' : '650ms');
      item.style.opacity = '0';
    }
    await Promise.all([
      animate($('.bird'), [{transform:'none'},{transform:'translate(10vw,-17vh) scale(.12)',opacity:0}], 1100),
      animate(veil, [{opacity:0},{opacity:0,offset:.25},{opacity:1}], quiet() ? 100 : 1250)
    ]);
    veil.style.opacity = '1';
    siteSound.cue('past');
    siteSound.navigate('past/index.html');
    return;
  }
  await animate($('.note'),[{opacity:1},{opacity:0}],140);
  showNote(false);
  const side = memories[destination].position === 'left' ? -1 : memories[destination].position === 'right' ? 1 : direction;
  const guide = animate($('.bird'),[{transform:'none'},{transform:'translate('+side*12+'vw,-55px) scale(.78)',offset:.48},{transform:'none'}],1150);
  const light = animate($('.sun'),[{opacity:.8},{opacity:.4},{opacity:.8}],1150);
  await animate($('.frame'),[{transform:'rotate(-2deg)'},{transform:'translateX('+(-direction*22)+'vw) scale(.58) rotate(-7deg)',opacity:.05,filter:'blur(2px)'}],260);
  current=destination;
  render();
  await Promise.all([guide,light,animate($('.frame'),[{transform:'translateX('+side*18+'vw) scale(.63)',opacity:.15,filter:'blur(2px)'},{transform:'rotate(-2deg)',opacity:1,filter:'blur(0)'}],1050)]);
  moving=false;
}
let noteOpened = -Infinity;
function openCurrentNote() {
  if (moving) return;
  showNote(true);
  noteOpened = performance.now();
  $('#advance').hidden=false;
}
document.addEventListener('click', event => {
  const target = event.target;
  if (moving || target.closest('details')) return;
  if ($('details').open) { $('details').open=false; return; }
  if ($('#edit').checked && target.closest('.note')) return;
  if ($('.note').hidden) {
    if (target.closest('.frame')) openCurrentNote();
    return;
  }
  if (performance.now() - noteOpened > 330) turn(1);
});
$('#edit').onchange = () => {
  $('textarea').readOnly = !$('#edit').checked;
  if ($('#edit').checked) { openCurrentNote(); $('textarea').focus(); }
  $('textarea').placeholder = $('#edit').checked ? '写下这张照片的回忆…' : '';
};
$('textarea').oninput = event => {
  memories[current].note = event.target.value;
  store(noteKey(current),event.target.value);
};
$('#export').onclick = () => {
  const url = URL.createObjectURL(new Blob(['const memories = '+JSON.stringify(memories,null,2)+';\n'],{type:'text/javascript'}));
  const link = document.createElement('a');
  link.href=url; link.download='memories.js'; link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
function configureMotion() {
  root.classList.toggle('paused',$('#pause').checked);
  root.classList.toggle('reduced',$('#reduce').checked);
  if (quiet()) for(const flight of flights) flight.finish();
}
for(const id of ['pause','reduce']) {
  const control = $('#'+id);
  control.checked = read('forest-'+id,'false')==='true';
  control.onchange = () => { store('forest-'+id,String(control.checked)); configureMotion(); };
}
systemMotion.addEventListener('change',configureMotion);
configureMotion();
render();
moving=true;
animate($('.frame'),[{opacity:0,transform:'translateY(-14px) scale(.65)'},{opacity:1,transform:'rotate(-2deg)'}],1200).then(()=>{moving=false;});
animate($('.bird'),[{transform:'translate(-18vw,-60px) scale(.32)',opacity:0},{transform:'none',opacity:1}],1350);
window.addEventListener('pageshow',event=>{if(event.persisted){document.querySelector('.past-arrival')?.remove();for(const item of [$('.frame'),$('.note')])item.style.removeProperty('opacity');moving=false;openCurrentNote();}});

const skipButton = $('#skip');
if (skipButton) skipButton.addEventListener('click', event => {
  event.preventDefault();
  event.stopPropagation();
  if (moving || skipButton.disabled) return;
  skipButton.disabled = true;
  moving = true;
  siteSound.clickCue();
  const veil = document.createElement('div');
  veil.className = 'past-arrival';
  document.body.append(veil);
  const reduced = quiet();
  for (const item of [$('.frame'), $('.note'), skipButton]) item.style.opacity = '0';
  Promise.all([
    animate($('.bird'), [{transform:'none'}, {transform:'translate(10vw,-17vh) scale(.12)', opacity:0}], reduced ? 100 : 850),
    animate(veil, [{opacity:0}, {opacity:1}], reduced ? 100 : 700)
  ]).then(() => {
    siteSound.cue('past');
    siteSound.navigate('past/index.html');
  });
});
