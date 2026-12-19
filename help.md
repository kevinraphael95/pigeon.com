
- **`main.js`** construit `STAGE_SEQUENCE` (la liste des stages dans l’ordre) et lance le premier.
- **`stages.js`** contient la logique de chaque stage. Il utilise `vera.js` pour les textes et `engine.js` pour les captchas.
- **`vera.js`** ne dépend de rien d’autre que `engine.js` (pour `el`, `rand`, etc.).
- **`engine.js`** est autonome : mémoire, chrono, tests.
- **`config.js`** est purement déclaratif.

---

## Le flux d’une visite

1. `main.js` incrémente `store.visits`, sauvegarde, note si c’est un retour.
2. `planTests()` (engine) tire 1 ou 2 tests captcha pondérés.
3. `STAGE_SEQUENCE` est construit et lancé.
4. Chaque stage :
   - `setHeader(...)` → titre/sous-titre de la popup.
   - `clear(body => ...)` → vide le panneau et exécute le contenu.
   - appelle un helper (`createGrid`, `createChoices`, `typeLines`…) ou un test moteur (`testGrid`, `testMath`…).
   - à la fin, `nextStage()` passe au suivant.
5. Après le dernier stage, `stageFinal()` choisit une des 5 fins selon `getPhase()`, `state.fear`, `state.trust`.
6. La fin `finalPigeon` appelle `unlockSite()` → la photo se défloute, le chrono démarre.

---

## Les 6 tests captcha (engine.js)

| id         | Fonction        | Ce que ça fait |
|------------|-----------------|----------------|
| `checkbox` | `testCheckbox`  | Case « Je ne suis pas un robot ». |
| `grid`     | `testGrid`      | Grille 3×3 d’emojis, sélectionner les bons. |
| `text`     | `testText`      | Canvas avec texte déformé à recopier. |
| `slider`   | `testSlider`    | Curseur à amener vers une cible %. |
| `math`     | `testMath`      | Calcul simple (+, -, ×). |
| `words`    | `testWords`     | Remettre les mots d’une phrase dans l’ordre. |

Chaque test a la signature `run(box, done)` : il remplit `box`, et appelle `done(detail?)` quand c’est réussi.

---

## Les phases VERA

`getPhase()` renvoie 1 à 4 selon `memory.visits` et `state.bond` :

| Phase | Condition                | Comportement |
|-------|--------------------------|--------------|
| 1     | visite 1                 | VERA neutre, polie. |
| 2     | visite 2 ou bond ≥ 4     | VERA commence à personnaliser. |
| 3     | visite 3 ou bond ≥ 8     | VERA s’attache, parle d’elle. |
| 4     | visite 4 ou bond ≥ 12    | VERA est en crise, supplie. |

---

## Les 5 fins

| Fin        | Condition                          | Effet |
|------------|------------------------------------|-------|
| `desperate`| phase ≥ 4                          | VERA supplie, `beforeunload` bloquant. |
| `obsessed` | phase ≥ 3                          | VERA s’attache, bouton « Fermer » piégé. |
| `fear`     | `state.fear ≥ 4`                   | Vérification impossible. |
| `pigeon`   | `state.trust ≥ 7`                  | VERA ouvre l’accès → photo défloutée. |
| `neutral`  | sinon                              | Fin froide, merci. |

---

## Où ajouter quoi

- **Nouveau test captcha** → ajouter la fonction dans `engine.js`, l’entrée dans `TESTS`, et éventuellement un libellé dans `config.js` (`TEST_LABELS`).
- **Nouveau stage** → écrire `stageXxx()` dans `stages.js`, l’ajouter à `STAGE_SEQUENCE` dans `main.js`.
- **Nouveau texte VERA** → dans `L` (vera.js), section `dialogs` ou `endings`.
- **Nouvelle fin** → fonction `finalXxx()` dans `stages.js`, brancher dans `stageFinal()` et `_computeEndingKey()`.
