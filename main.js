/* ================================================================
   MAIN.JS — Flux : max 3 captchas, puis le pigeon
================================================================ */

/* Une visite de plus */
store.visits++;
memory.visits = store.visits;
memory.lastTrust = 0;
saveStore();

/* Retour ? */
state.returning = store.visits > 1;

/* ---- Tirage : 1 ou 2 tests captcha ---- */
const plan = planTests();          // ex. ['grid', 'math']
state.gridTypes = pickGridTypes(); // 2 types de grille au hasard

/* ---- Séquence : checkbox + 1 ou 2 tests tirés + fin ---- */
STAGE_SEQUENCE = [
  stageCheckbox,      // 1er captcha : "je ne suis pas un robot"
];

plan.forEach(id => {
  if (id === 'grid')     STAGE_SEQUENCE.push(() => stageGrid1());
  if (id === 'text')     STAGE_SEQUENCE.push(stageCaptchaText);
  if (id === 'slider')   STAGE_SEQUENCE.push(stageSlider);
  if (id === 'math')     STAGE_SEQUENCE.push(stageMath);
  if (id === 'words')    STAGE_SEQUENCE.push(stageWordOrder);
  if (id === 'checkbox') { /* déjà fait au début */ }
});

/* Fin directe : après les tests, on ouvre le site pigeon */
STAGE_SEQUENCE.push(stageFinal);

TOTAL_STAGES = STAGE_SEQUENCE.length;

/* ---- Chrono ---- */
let baseMs = 0;
setInterval(() => {
  tickTimer(() => {
    if (!$('site').classList.contains('unlocked')) return;
    $('timerTotal').textContent   = fmtDuration(baseMs + sessionMs);
    $('timerSession').textContent = fmtDuration(sessionMs);
  });
}, 250);

/* ---- Déblocage du site ---- */
function unlockSite() {
  $('site').classList.add('unlocked');
  $('gate').classList.add('closing');
  setTimeout(() => { $('gate').hidden = true; }, 700);
  baseMs = Math.floor(store.totalMs / 1000) * 1000;
  startViewing();
}

/* ---- Blague clic droit ---- */
const JOKE_TEXT = 'You wouldn’t copy paste a pigeon.';
let _jokeTimer = null;
function showJoke(x, y) {
  let box = document.getElementById('jokeBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'jokeBox';
    document.body.appendChild(box);
  }
  box.textContent = JOKE_TEXT;
  box.style.left = Math.min(x, window.innerWidth  - 280) + 'px';
  box.style.top  = Math.min(y, window.innerHeight - 60)  + 'px';
  box.classList.remove('show');
  void box.offsetWidth;
  box.classList.add('show');
  clearTimeout(_jokeTimer);
  _jokeTimer = setTimeout(() => box.classList.remove('show'), 2200);
}
document.querySelectorAll('#site .frame').forEach(img => {
  img.addEventListener('contextmenu', e => { e.preventDefault(); showJoke(e.clientX, e.clientY); });
  img.addEventListener('dragstart',   e => e.preventDefault());
});

/* ---- Démarrage ---- */
document.addEventListener('DOMContentLoaded', () => {
  STAGE_SEQUENCE[0]();
});
