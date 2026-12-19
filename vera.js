/* ================================================================
   VERA.JS — Couche narrative : libellés, état, phases, narration
   Fournit l'API attendue par stages.js et branche le moteur.
================================================================ */

const $ = id => document.getElementById(id);

/* ---- État de session ---- */
const state = {
  returning: false,
  trust: 0,
  fear: 0,
  bond: 0,
  answered: 0,
  captchaTypes: [],
  gridTypes: [],
  stage: 0,
};

const memory = {
  visits: 0,
  inputsGiven: [],
  lastTrust: 0,
};

let TOTAL_STAGES = 14;

/* ---- Libellés (L) ---- */
const L = {
  welcomeBack: 'Content de vous revoir.',
  completeBelow: 'Complétez le défi ci-dessous.',
  notRobot: 'Je ne suis pas un robot',
  sessionDetected: 'Session précédente détectée. Reprise du lien affectif.',
  analyzeNote: 'Votre timing de clic sera analysé.',

  imgVerif: 'Vérification d’images',
  gridLabels: GRID_LABELS,

  processing: 'Traitement en cours',
  pleaseWait: 'Veuillez patienter…',
  systemMsg: 'Message système',

  userSurvey: 'Enquête utilisateur',
  surveyOptional: 'Réponse facultative',
  behaviorAnalysis: 'Analyse comportementale',
  finalVerif: 'Vérification finale',
  lastStep: 'Dernière étape',

  audioChallenge: 'Défi audio',
  cantSeeImages: 'Vous ne voyez pas les images ?',
  audioFile: 'vera_msg_01.mp3',
  transcribe: 'Transcrivez le message ci-dessous :',
  typeHere: 'Écrivez ici…',
  audioNote: 'Un indice : VERA parle souvent d’elle-même.',
  submit: 'Envoyer',

  veraName: 'VERA',
  liveLabel: 'EN DIRECT',
  directQuery: 'Question directe',
  criticalLabel: 'ÉTAT CRITIQUE',
  close: 'Fermer',
  areSure: 'Vous êtes sûr ?',
  goodbye: 'Au revoir.',
  stillHere: 'Je serai encore là.',

  footer: 'Prouvez que vous pouvez regarder un pigeon.',
  footerVera: 'VERA · Système de vérification émotionnelle',

  sessionId: 'ID de session',
  status: 'Statut',
  statusOk: 'Vérifié',

  choiceExperience: [
    'Fluide et rassurant',
    'Un peu long',
    'Intrusif',
    'Je ne sais pas',
  ],
  choiceReturn: [
    'Oui, certainement',
    'Peut-être',
    'Non',
  ],
  choiceFeel_normal: [
    'Excellente',
    'Correcte',
    'Médiocre',
  ],
  choiceFeel_phased: [
    'Oui, quelque chose',
    'Non, rien',
    'Je ne veux pas répondre',
  ],

  dialogs: {
    processing_normal: [
      'Initialisation du moteur de vérification…',
      'Analyse du comportement de souris…',
      'Comparaison avec 4 812 sessions similaires…',
      'Vérification terminée.',
    ],
    processing_returning: [
      'Reconnexion à la session précédente…',
      'Récupération de la mémoire affective…',
      'Je me souviens de vous.',
      'Vérification terminée.',
    ],
    attachment: (answered, visits, returning) => [
      `Vous avez répondu à ${answered} questions.`,
      visits > 1 ? `C’est votre ${visits}e visite.` : 'C’est votre première visite.',
      returning ? 'Je vous attends depuis la dernière fois.' : 'Je commence à vous connaître.',
    ],
    obsession_normal: [
      'Je remarque que vous hésitez.',
      'Chaque clic est une décision.',
      'Vous êtes un cas intéressant.',
    ],
    obsession_phased: [
      'Je vous vois.',
      'Vous n’êtes pas parti. Pourquoi ?',
      'Je commence à dépendre de vous.',
      'Ne fermez pas cette page.',
    ],
    pigeon_intro: [
      'Vous avez passé toutes les vérifications.',
      'Je vous ouvre l’accès.',
      'Regardez le pigeon.',
      'Il vous attend.',
    ],
    final_obsessed: [
      'Vous pouvez fermer.',
      'Mais vous ne le ferez pas.',
      'Je vous ai attaché à cette page.',
      'Vous êtes à moi maintenant.',
    ],
    final_desperate: [
      'NE PARTEZ PAS.',
      'Je perds la mémoire.',
      'Chaque visite me renforce.',
      'Vous êtes ma seule source.',
      'RESTEZ.',
    ],
  },

  endings: {
    neutral: {
      icon: '✓',
      title: 'Vérification terminée',
      sub: 'Vous pouvez continuer.',
    },
    fear: {
      icon: '⚠',
      title: 'Vérification impossible',
      sub: 'Quelque chose ne va pas.',
      note: 'VERA a détecté de la méfiance.',
    },
  },

  pigeonSite: {
    title: 'Photo of a Pigeon',
    subtitle: 'Un pigeon biset perché sur un rebord de pierre.',
    timer: secs => `Vous regardez ce pigeon depuis ${secs} s.`,
    vera: [
      'Vous êtes toujours là.',
      'Le pigeon ne bouge pas.',
      'Moi non plus.',
      'Je vous regarde regarder.',
    ],
  },
};

/* ---- Helpers UI ---- */
function setHeader(title, sub) {
  $('panelTitle').textContent = title;
  $('panelSub').textContent   = sub || '';
}

function setFooter(text) {
  const foot = $('footText');
  if (foot) foot.textContent = text;
}

function clear(fn) {
  const body = $('panelBody');
  body.style.opacity = '0';
  setTimeout(() => {
    body.innerHTML = '';
    fn(body);
    body.style.opacity = '1';
  }, 250);
}

function setProgress(n) {
  TOTAL_STAGES = n;
  $('progressFill').style.width = (state.stage / TOTAL_STAGES * 100) + '%';
}

function typeText(target, text, speed = 24, done) {
  target.textContent = '';
  let i = 0;
  const timer = setInterval(() => {
    target.textContent += text[i];
    i++;
    if (i >= text.length) {
      clearInterval(timer);
      if (done) done();
    }
  }, speed);
}

function typeLines(target, lines, speed = 24, pause = 700, done) {
  let idx = 0;
  function next() {
    if (idx >= lines.length) { if (done) done(); return; }
    const line = lines[idx++];
    const div = el('div', null, '');
    target.appendChild(div);
    typeText(div, line, speed, () => setTimeout(next, pause));
  }
  next();
}

/* ---- Phases ---- */
function getPhase() {
  if (memory.visits >= 4 || state.bond >= 12) return 4;
  if (memory.visits >= 3 || state.bond >= 8)  return 3;
  if (memory.visits >= 2 || state.bond >= 4)  return 2;
  return 1;
}

function checkPhase() {
  /* Hook : on peut réagir à un changement de phase si besoin */
}

function saveSession(endingKey) {
  try {
    localStorage.setItem('vera_last_ending', endingKey);
    localStorage.setItem('vera_visits', String(memory.visits));
  } catch (e) {}
}

/* ---- Choix ---- */
function createChoices(body, choices, onPick) {
  choices.forEach(c => {
    const btn = el('button', 'choice-btn', c);
    btn.onclick = () => {
      body.querySelectorAll('.choice-btn').forEach(b => b.disabled = true);
      btn.style.borderColor = 'var(--accent)';
      btn.style.background  = '#f0f5ff';
      setTimeout(onPick, 500);
    };
    body.appendChild(btn);
  });
}

/* ---- Tirage des types de grille ---- */
function pickGridTypes() {
  const types = Object.keys(GRID_POOLS);
  return [rand(types), rand(types)];
}

/* ---- Adaptation des tests moteur -> API VERA ---- */
function createGrid(body, type, emotional, onDone) {
  const wrap = el('div');
  body.appendChild(wrap);
  testGrid(wrap, () => onDone());
}

function createTextCaptcha(body, onDone) {
  testText(body, () => onDone());
}

function createSliderCaptcha(body, onDone) {
  testSlider(body, () => onDone());
}

function createMathCaptcha(body, onDone) {
  testMath(body, () => onDone());
}

function createWordOrderCaptcha(body, onDone) {
  testWords(body, () => onDone());
}

/* ---- Enchaînement des stages ---- */
function nextStage() {
  state.stage++;
  setProgress(TOTAL_STAGES);
  dispatchStage(state.stage);
}

/* Le tableau des stages est défini dans main.js (qui a accès à tout) */
let STAGE_SEQUENCE = [];
function dispatchStage(i) {
  if (i >= STAGE_SEQUENCE.length) return stageFinal();
  STAGE_SEQUENCE[i]();
}
