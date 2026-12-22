const get = id => document.getElementById(id);
const form = get('question');
const answer = get('answer');
const reply = get('reply');
const next = get('next');
const gift = get('gift');
const message = get('message');
const answerKey = 'linbao.future.answer';
form.querySelector('label').textContent = winterCopy.question;
reply.querySelector('span').textContent = winterCopy.response;
reply.setAttribute('aria-label', winterCopy.response + '，点击关闭');
message.textContent = winterCopy.gift;
try {
  answer.value = localStorage.getItem(answerKey) || '';
} catch {
  get('storageWarning').hidden = false;
}
function driftPetals(count, glowing) {
  const layer = document.querySelector('.petal-field');
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('i');
    const size = 2 + Math.random() * 3;
    dot.className = glowing ? 'spark' : '';
    dot.style.cssText = 'left:' + Math.random()*100 + '%;width:' + size +
      'px;height:' + size + 'px;animation-duration:' + (8+Math.random()*10) +
      's;animation-delay:-' + Math.random()*14 + 's;--still:' + Math.random()*100 + '%';
    layer.append(dot);
  }
}
function reveal(element) {
  element.hidden = false;
  element.focus();
}
const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches || (() => {
  try { return ['pause','reduce'].some(key => localStorage.getItem('forest-'+key)==='true'); } catch { return false; }
})();
document.documentElement.classList.toggle('reduced', quiet);
setTimeout(() => { form.inert = false; document.querySelector('.paper').classList.add('ready'); }, quiet ? 100 : 2100);
let lastAction = -Infinity;
function acceptAction() {
  const now = performance.now();
  if (now-lastAction < 380) return false;
  lastAction = now;
  return true;
}
driftPetals(28, false);
answer.addEventListener('input', () => answer.setCustomValidity(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!answer.value.trim()) {
    answer.setCustomValidity('请先写下你的答案');
    answer.reportValidity();
    return;
  }
  try {
    localStorage.setItem(answerKey, answer.value);
  } catch {
    get('storageWarning').hidden = false;
  }
  if (!acceptAction()) return;
  answer.blur();
  form.hidden = true;
  driftPetals(9, true);
  reveal(reply);
});
reply.onclick = () => {
  if (!acceptAction()) return;
  reply.hidden = true;
  reveal(next);
};
next.onclick = () => {
  if (!acceptAction()) return;
  next.hidden = true;
  document.querySelector('main').classList.add('ending');
  reveal(gift);
};
gift.onclick = () => {
  if (!acceptAction() || gift.disabled) return;
  gift.disabled = true;
  setTimeout(() => { gift.hidden = true; reveal(message); }, quiet ? 100 : 300);
};
