function showNote(open) {
  const layout=document.querySelector('.layout');
  layout.classList.toggle('open',open);
  document.querySelector('.note').hidden=!open;
  document.querySelector('.frame').setAttribute('aria-expanded',String(open));
}
