const slides = [...document.querySelectorAll('.slide')];
const durations = [8, 12, 13, 15, 13, 10, 7];
const stage = document.querySelector('.stage');
const button = id => document.getElementById(id);
let index = 0;
let playing = false;
let finished = false;
let timer, deadline, remaining;
function schedule() {
  clearTimeout(timer);
  if (!playing) return;
  deadline = performance.now() + remaining;
  timer = setTimeout(() => {
    if (index < slides.length - 1) show(index + 1);
    else {
      finished = true;
      pause();
      button('play').textContent = 'Replay';
    }
  }, remaining);
}
function pause() {
  if (playing) remaining = Math.max(0, deadline - performance.now());
  playing = false;
  clearTimeout(timer);
  button('play').textContent = 'Play';
}
function show(next) {
  finished = false;
  index = Math.max(0, Math.min(next, slides.length - 1));
  document.documentElement.style.setProperty("--progress", ((index + 1) / slides.length * 100) + "%");
  slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
  stage.scrollTop = 0;
  button('count').textContent = (index + 1) + ' / ' + slides.length;
  button('prev').disabled = index === 0;
  button('next').disabled = index === slides.length - 1;
  remaining = durations[index] * 1000;
  schedule();
}
function manual(next) { pause(); show(next); }
button('prev').onclick = () => manual(index - 1);
button('next').onclick = () => manual(index + 1);
button('play').onclick = () => {
  if (playing) return pause();
  if (finished || (index === slides.length - 1 && remaining === durations[index] * 1000)) show(0);
  playing = true;
  button('play').textContent = 'Pause';
  schedule();
};
button('full').hidden = !document.fullscreenEnabled;
button('full').onclick = async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
};
document.addEventListener('fullscreenchange', () => button('full').textContent = document.fullscreenElement ? 'Exit full' : 'Fullscreen');
document.addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey) return;
  const targets = {ArrowRight:index+1, ArrowLeft:index-1, Home:0, End:slides.length-1};
  if (e.key in targets) { e.preventDefault(); manual(targets[e.key]); }
  if (e.code === 'Space' && !e.target.closest('button,a')) { e.preventDefault(); button('play').click(); }
});
let start;
stage.addEventListener("touchcancel", () => { start = null; }, {passive:true});
stage.addEventListener('touchstart', e => {start = e.touches.length === 1 ? e.touches[0] : null;}, {passive:true});
stage.addEventListener('touchend', e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) manual(index - Math.sign(dx));
  start = null;
}, {passive:true});
document.addEventListener('visibilitychange', () => {if (document.hidden) pause();});
show(0);
