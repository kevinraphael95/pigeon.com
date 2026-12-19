/* ================================================================
   MAIN.JS — Flux : VERA pilote, le moteur exécute les captchas
================================================================ */

const $ = id => document.getElementById(id);

/* Une visite de plus */
store.visits++;
memory.visits = store.visits;
memory.lastTrust = 0;
saveStore();

/* Retour ? */
state.returning = store.visits > 1;

/* Types de captcha tirés par le moteur */
state.captchaTypes = planTests();

/* Séquence des stages VERA */
STAGE_SEQUENCE = [
  stageCheckbox,
  () => stageGrid1(),
  stageCaptchaText,
  stageDialog1,
  stageChoice1,
  () => stageGrid2(),
  stageSlider,
  stageDialog2,
  stageMath,
  stageTyping1,
  stageWordOrder,
  stageChoice2,
  stageDialog3,
  stageGridEmotional,
];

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

/* ---- Déblocage du site (appelé par stageFinal -> finalPigeon) ---- */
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
