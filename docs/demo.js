'use strict';
const product = document.querySelector('.product');
const scenes = Array.from(product.querySelectorAll('video'));
const switches = product.querySelectorAll('[aria-controls]');
const play = document.querySelector('#motion');
const lang = document.querySelector('.lang');
const caption = document.querySelector('.caption');
const labels = {
  dock: ru ? 'Светлые и тёмные значки в доке' : 'Light and dark icons in the dock',
  reef: ru ? 'Живые обои · Аквариум' : 'Live wallpaper · Aquarium',
  fire: ru ? 'Живые обои · Камин' : 'Live wallpaper · Fireplace'
};
const other = ru ? 'en' : 'ru';
lang.hreflang = other;
lang.setAttribute('aria-label', ru ? 'English' : 'Русский');
let current = scenes[0];
let inView = false;
let stopped = matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData;
function updateButton() {
  const running = !current.paused;
  play.classList.toggle('playing', running);
  const title = running ? (ru ? 'Пауза' : 'Pause') : (ru ? 'Смотреть' : 'Play');
  play.setAttribute('aria-label', title);
  play.title = title;
}
function sync() {
  if (stopped || !inView || document.hidden) current.pause();
  else current.play().catch(updateButton);
  updateButton();
}
function select(id) {
  const next = scenes.find(v => v.id === id);
  if (!next) return;
  if (next !== current) {
    current.pause();
    current.hidden = true;
    current = next;
    current.hidden = false;
  }
  product.dataset.scene = id;
  caption.textContent = labels[id];
  switches.forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('aria-controls') === id)));
  sync();
}
function fromLocation() {
  lang.href = '?lang=' + other + location.hash;
  const hash = location.hash.slice(1);
  if (Object.prototype.hasOwnProperty.call(labels,hash)) select(hash);
}
scenes.forEach(v => {
  v.muted = true;
  v.setAttribute('aria-label',labels[v.id]);
  v.addEventListener('play',updateButton);
  v.addEventListener('pause',updateButton);
});
for (const b of switches) b.addEventListener('click', () => {
  const id = b.getAttribute('aria-controls');
  history.replaceState(null, '', '#' + id);
  fromLocation();
});
play.addEventListener('click', () => {
  stopped = !current.paused;
  if (!stopped) inView = true;
  sync();
});
fromLocation();
window.addEventListener('hashchange',fromLocation);
document.addEventListener('visibilitychange',sync);
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }, {threshold:0.15}).observe(product);
} else { inView = true; sync(); }
const copy = document.querySelector('#copy');
let reset;
copy.addEventListener('click', async () => {
  const code = copy.previousElementSibling;
  try {
    await navigator.clipboard.writeText(code.textContent.trim());
    copy.textContent = ru ? 'Скопировано' : 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    copy.textContent = ru ? 'Код выделен' : 'Code selected';
  }
  clearTimeout(reset);
  reset = setTimeout(() => { copy.textContent = ru ? 'Скопировать' : 'Copy'; }, 2400);
});
