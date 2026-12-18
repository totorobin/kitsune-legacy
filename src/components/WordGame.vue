<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref, watch} from 'vue';
import {
    BAG,
    type BagTile,
    canFormWord,
    drawLetters,
    findBestWords,
    LETTER_COUNT,
    normalizeWord,
    tirerTuile,
    WORD_GAME_TIME,
} from '../utils/wordGame';
import {DICTIONNAIRE, DICTIONNAIRE_MOTS} from '../utils/dictionnaire';

type DrawMode = 'aleatoire' | 'semi' | 'manuel';

const MODES: {value: DrawMode; label: string}[] = [
    {value: 'aleatoire', label: 'Aléatoire'},
    {value: 'semi', label: 'Semi-aléatoire'},
    {value: 'manuel', label: 'Manuel'},
];

// Alphabet proposé en mode manuel, séparé en voyelles et consonnes (comme les petits et grands nombres des chiffres)
const LETTRES = [...new Set(BAG.map(tuile => tuile.letter))].sort();
const estVoyelle = (lettre: string) => BAG.some(tuile => tuile.letter === lettre && tuile.vowel);
const VOYELLES = LETTRES.filter(estVoyelle);
const CONSONNES = LETTRES.filter(lettre => !estVoyelle(lettre));

const mode = ref<DrawMode>('aleatoire');
const vowelCount = ref(4);
const phase = ref<'setup' | 'playing' | 'finished'>('setup');
// Lettres choisies ou tirées une à une (modes semi-aléatoire et manuel), dans l'ordre de sélection.
const tirage = ref<BagTile[]>([]);
// Lettres de la manche en cours.
const letters = ref<string[]>([]);
// Positions (dans `letters`) des lettres ajoutées au mot, dans l'ordre où elles ont été cliquées.
const motIndices = ref<number[]>([]);
const timeLeft = ref(WORD_GAME_TIME);
let timer: ReturnType<typeof setInterval> | undefined;
let deadline = 0;

const answer = computed(() => motIndices.value.map(index => letters.value[index]).join(''));
const tirageComplet = computed(() => tirage.value.length === LETTER_COUNT);
const estTiree = (tuile: BagTile) => tirage.value.some(tiree => tiree.id === tuile.id);
const disponibles = computed(() => BAG.filter(tuile => !estTiree(tuile)));
const peutTirer = (voyelle: boolean) => !tirageComplet.value && disponibles.value.some(tuile => tuile.vowel === voyelle);

// Barre de temps : même affichage que GameHeader du jeu des chiffres
const pourcentageTemps = computed(() => (timeLeft.value / WORD_GAME_TIME) * 100);
const couleurTemps = computed(() => {
    if (pourcentageTemps.value > 66) return '#FF6B00';
    if (pourcentageTemps.value > 33) return '#FF8C40';
    return '#E65C00';
});

// Raccourcis affichés sur les boutons, seulement sans écran tactile (comme OperatorsPanel)
const afficherRaccourcis = !('ontouchstart' in window || navigator.maxTouchPoints > 0);

const valid = computed(() => canFormWord(answer.value, letters.value) && DICTIONNAIRE_MOTS.has(normalizeWord(answer.value)));
const solutions = computed(() => phase.value === 'finished' ? findBestWords(DICTIONNAIRE, letters.value) : []);
// Meilleurs mots regroupés par longueur, du plus long au plus court (les mots restent triés dans chaque groupe)
const groupesSolutions = computed(() => {
    const groupes: {longueur: number; mots: string[]}[] = [];
    for (const mot of solutions.value) {
        const dernier = groupes[groupes.length - 1];
        if (dernier?.longueur === mot.length) dernier.mots.push(mot);
        else groupes.push({longueur: mot.length, mots: [mot]});
    }
    return groupes;
});

function tirerSemi(voyelle: boolean) {
    const tuile = tirerTuile(disponibles.value, voyelle);
    if (tuile) tirage.value.push(tuile);
}

// Mode manuel : un clic ajoute un exemplaire de la lettre, dans la limite du sac et de dix lettres.
const nombreDans = (lettre: string) => tirage.value.filter(tuile => tuile.letter === lettre).length;
const exemplaires = (lettre: string) => BAG.filter(tuile => tuile.letter === lettre).length;
const peutAjouter = (lettre: string) => !tirageComplet.value && nombreDans(lettre) < exemplaires(lettre);

function ajouterLettre(lettre: string) {
    const tuile = BAG.find(candidate => candidate.letter === lettre && !estTiree(candidate));
    if (tuile && peutAjouter(lettre)) tirage.value.push(tuile);
}

function retirerLettre(index: number) {
    tirage.value.splice(index, 1);
}

function viderTirage() {
    tirage.value = [];
}

// Pendant la manche : un clic ajoute la lettre au mot (elle est barrée), un second clic la retire.
function basculerLettre(index: number) {
    if (phase.value !== 'playing') return;
    const position = motIndices.value.indexOf(index);
    if (position === -1) motIndices.value.push(index);
    else motIndices.value.splice(position, 1);
}

function effacerMot() {
    motIndices.value = [];
}

function retirerDerniereLettre() {
    motIndices.value.pop();
}

// Clavier pendant la manche : une lettre ajoute son prochain exemplaire libre (comme un clic sur une tuile libre),
// Retour arrière retire la dernière lettre, Échap efface le mot, Entrée valide.
function lettreTapee(event: KeyboardEvent): string | undefined {
    if (event.key.length !== 1) return undefined;
    const lettre = normalizeWord(event.key);
    return /^[A-Z]$/.test(lettre) ? lettre : undefined;
}

function toucheClavier(event: KeyboardEvent) {
    if (phase.value !== 'playing' || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Backspace') {
        event.preventDefault();
        retirerDerniereLettre();
    } else if (event.key === 'Escape') {
        effacerMot();
    } else if (event.key === 'Enter') {
        // Sur un bouton, Entrée déclenche déjà l'action du bouton (Valider, Effacer)
        if (event.target instanceof HTMLButtonElement) return;
        event.preventDefault();
        finish();
    } else {
        const lettre = lettreTapee(event);
        if (!lettre || event.repeat) return;
        const index = letters.value.findIndex((candidate, position) => candidate === lettre && !motIndices.value.includes(position));
        if (index !== -1) motIndices.value.push(index);
    }
}

function stopTimer() {
    if (timer) clearInterval(timer);
    timer = undefined;
}

function finish() {
    stopTimer();
    timeLeft.value = 0;
    phase.value = 'finished';
}

function demarrer(lettresDeLaManche: string[]) {
    stopTimer();
    letters.value = lettresDeLaManche;
    motIndices.value = [];
    timeLeft.value = WORD_GAME_TIME;
    phase.value = 'playing';
    deadline = Date.now() + WORD_GAME_TIME * 1000;
    timer = setInterval(() => {
        timeLeft.value = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        if (timeLeft.value === 0) finish();
    }, 250);
}

function demarrerAleatoire() {
    demarrer(drawLetters(vowelCount.value));
}

function lancerTirage() {
    if (tirageComplet.value) demarrer(tirage.value.map(tuile => tuile.letter));
}

function nouvellePartie() {
    stopTimer();
    phase.value = 'setup';
    letters.value = [];
    tirage.value = [];
    motIndices.value = [];
    timeLeft.value = WORD_GAME_TIME;
}

// Changer de mode repart d'un tirage vierge (impossible pendant une manche).
watch(mode, () => {
    if (phase.value !== 'playing') nouvellePartie();
});

onMounted(() => window.addEventListener('keydown', toucheClavier));
onUnmounted(() => {
    stopTimer();
    window.removeEventListener('keydown', toucheClavier);
});
</script>

<template>
  <section class="word-game">
    <!-- Choix du mode : mêmes cartes que le sélecteur de mode du jeu des chiffres -->
    <template v-if="phase === 'setup'">
      <div class="game-mode-selector">
        <h2>Choisissez un mode de tirage</h2>
        <div class="mode-options" role="radiogroup" aria-label="Mode de tirage">
          <label v-for="option in MODES" :key="option.value" class="mode-option" :class="{ selected: mode === option.value }">
            <input type="radio" name="mode-tirage" :value="option.value" v-model="mode" />
            <span class="mode-title">{{ option.label }}</span>
          </label>
        </div>
      </div>

      <div v-if="mode === 'aleatoire'" class="setup-row">
        <label for="vowels">Nombre de voyelles</label>
        <select id="vowels" v-model.number="vowelCount">
          <option v-for="count in LETTER_COUNT + 1" :key="count - 1" :value="count - 1">{{ count - 1 }}</option>
        </select>
        <button type="button" class="start-game-btn" @click="demarrerAleatoire">Commencer</button>
      </div>

      <div v-else-if="mode === 'semi'" class="draw-buttons">
        <button type="button" class="game-button" :disabled="!peutTirer(true)" @click="tirerSemi(true)">Tirer une voyelle</button>
        <button type="button" class="game-button" :disabled="!peutTirer(false)" @click="tirerSemi(false)">Tirer une consonne</button>
      </div>

      <div v-else class="manual-game-setup">
        <h4>Lettres</h4>
        <h5>Voyelles</h5>
        <div class="tiles-grid">
          <button v-for="lettre in VOYELLES" :key="lettre" type="button" class="tile-option" :class="{ selected: nombreDans(lettre) > 0 }" :disabled="!peutAjouter(lettre)" @click="ajouterLettre(lettre)">
            <strong>{{ lettre }}</strong>
            <span v-if="nombreDans(lettre)" class="selection-count">{{ nombreDans(lettre) }}</span>
          </button>
        </div>
        <h5>Consonnes</h5>
        <div class="tiles-grid">
          <button v-for="lettre in CONSONNES" :key="lettre" type="button" class="tile-option" :class="{ selected: nombreDans(lettre) > 0 }" :disabled="!peutAjouter(lettre)" @click="ajouterLettre(lettre)">
            <strong>{{ lettre }}</strong>
            <span v-if="nombreDans(lettre)" class="selection-count">{{ nombreDans(lettre) }}</span>
          </button>
        </div>
      </div>

      <div v-if="mode !== 'aleatoire'" class="selection-summary">
        <p>{{ mode === 'manuel' ? 'Lettres choisies' : 'Lettres tirées' }} : {{ tirage.length }} / {{ LETTER_COUNT }}</p>
        <div class="selected-tiles-list" :aria-label="mode === 'manuel' ? 'Lettres choisies' : 'Lettres tirées'">
          <div v-for="(tuile, index) in tirage" :key="tuile.id" class="selected-tile">
            <span class="lettre">{{ tuile.letter }}</span>
            <button v-if="mode === 'manuel'" type="button" class="remove-tile" :aria-label="`Retirer la lettre ${tuile.letter}`" @click="retirerLettre(index)">×</button>
          </div>
        </div>
        <div class="setup-actions">
          <button type="button" class="start-game-btn" :disabled="!tirageComplet" @click="lancerTirage">Lancer la manche</button>
          <button type="button" class="secondary-btn" :disabled="tirage.length === 0" @click="viderTirage">Recommencer le tirage</button>
        </div>
      </div>
    </template>

    <div v-if="phase !== 'setup'" class="game-area">
      <div class="target-word">Mot le plus long</div>
      <div v-if="phase === 'playing'" class="timer-container">
        <div class="timer" role="timer">Temps restant: {{ timeLeft }}s</div>
        <div class="progress-bar-container">
          <div class="progress-bar" :style="{ width: pourcentageTemps + '%', backgroundColor: couleurTemps }"></div>
        </div>
      </div>

      <div class="letters" role="group" aria-label="Lettres disponibles">
        <label v-for="(letter, index) in letters" :key="index" class="letters-tile">
          <input
            type="checkbox"
            :checked="motIndices.includes(index)"
            :disabled="phase !== 'playing'"
            @change="basculerLettre(index)"
          />
          <span class="lettre">{{ letter }}</span>
        </label>
      </div>

      <div class="controls">
        <button type="button" class="game-button control-button" :disabled="phase !== 'playing' || motIndices.length === 0" @click="effacerMot">
          Effacer
          <span v-if="afficherRaccourcis" class="key-hint" aria-hidden="true">Échap</span>
        </button>
        <button type="button" class="game-button undo-button" title="Retirer la dernière lettre" aria-label="Retirer la dernière lettre" :disabled="phase !== 'playing' || motIndices.length === 0" @click="retirerDerniereLettre">
          ↩
          <span v-if="afficherRaccourcis" class="key-hint" aria-hidden="true">⌫</span>
        </button>
        <button type="button" class="game-button validate-button" :disabled="phase !== 'playing'" @click="finish">
          Valider
          <span v-if="afficherRaccourcis" class="key-hint" aria-hidden="true">Entrée</span>
        </button>
      </div>

      <!-- Mot en cours : même zone que l'expression du jeu des chiffres -->
      <div class="expression">
        <div v-if="answer" id="word-answer" class="current-expression" aria-live="polite">{{ answer }}</div>
      </div>

      <div v-if="phase === 'finished'" class="solutions-display" aria-live="polite">
        <h2>Résultat</h2>
        <p v-if="valid" class="best-result"><strong>Mot accepté :</strong> {{ normalizeWord(answer) }} — {{ normalizeWord(answer).length }} points.</p>
        <p v-else class="best-result"><strong>Mot non accepté :</strong> vérifiez le tirage et le dictionnaire.</p>
        <template v-if="solutions.length">
          <p><strong>Meilleurs mots</strong> (les plus longs d'abord) :</p>
          <div v-for="groupe in groupesSolutions" :key="groupe.longueur" class="solution-group">
            <h3>{{ groupe.longueur }} lettres ({{ groupe.mots.length }})</h3>
            <div class="solution-items">
              <div v-for="mot in groupe.mots" :key="mot" class="solution-item">{{ mot }}</div>
            </div>
          </div>
        </template>
        <p v-else>Aucun mot trouvé dans le dictionnaire pour ce tirage.</p>
      </div>

      <button v-if="phase === 'finished'" type="button" class="start-game-btn" @click="nouvellePartie">Nouvelle partie</button>
    </div>

    <p class="dictionary-note">Dictionnaire : Lexique 3 (CC BY-SA 4.0) ; noms propres : @langle/fr (Wiktionnaire, CC BY-SA 4.0).</p>
  </section>
</template>

<style scoped>
/* Habillage du jeu des chiffres : conteneur, tuiles, barre de temps, zone d'expression, résultats */
.word-game {
  max-width: 700px;
  margin: auto;
  padding: 20px;
  position: relative;
  background-color: var(--kitsune-light);
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.game-area {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Cibles tactiles : au moins 44 px de haut (recommandation WCAG 2.5.5) */
button, select, input { padding: 8px; font-size: 1rem; }
button { cursor: pointer; min-height: 44px; touch-action: manipulation; }

/* Choix du mode : cartes du sélecteur de mode des chiffres */
.game-mode-selector { margin: 20px 0; text-align: center; }
.game-mode-selector h2 { margin-top: 0; color: var(--kitsune-dark); }

.mode-options {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 15px;
}

.mode-option {
  position: relative;
  display: block;
  flex: 1;
  max-width: 300px;
  padding: 20px;
  border-radius: 8px;
  background-color: #f5f5f5;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.3s ease;
}

.mode-option input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
  margin: 0;
  padding: 0;
}

.mode-option:hover { transform: translateY(-5px); box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1); }
.mode-option.selected { border-color: var(--kitsune-orange); background-color: var(--kitsune-light-orange); }
.mode-option:focus-within { outline: 3px solid var(--kitsune-dark-orange); outline-offset: 2px; }
.mode-title { font-size: 1.1rem; font-weight: bold; color: var(--kitsune-dark); }

.setup-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 20px;
}

.setup-row select { padding: 10px; font-size: 18px; border: 2px solid #ddd; border-radius: 4px; }

.draw-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 20px;
}

/* Réglage manuel : même habillage que la configuration des tuiles des chiffres */
.manual-game-setup {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 20px;
  margin-top: 20px;
}

.manual-game-setup h4, .manual-game-setup h5 { color: var(--kitsune-dark); margin-top: 0; }
.manual-game-setup h5 { margin-bottom: 10px; }

.tiles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, 44px);
  gap: 10px;
  margin-bottom: 15px;
}

.tile-option {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: none;
  border-radius: 4px;
  background-color: #eee;
  color: var(--kitsune-dark);
  font-size: 16px;
  transition: all 0.2s ease;
}

.tile-option:hover:not(:disabled) { background-color: #ddd; }
.tile-option.selected { background-color: var(--kitsune-orange); color: white; }
.tile-option:disabled { cursor: not-allowed; }
.tile-option:disabled:not(.selected) { opacity: 0.5; }

.selection-count {
  position: absolute;
  top: -5px;
  right: -5px;
  background-color: white;
  color: var(--kitsune-dark);
  border: 1px solid var(--kitsune-orange);
  border-radius: 50%;
  width: 18px;
  height: 18px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.selection-summary { margin-top: 20px; }

.selected-tiles-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 10px 0 20px;
}

.selected-tile {
  display: flex;
  align-items: center;
  background-color: var(--kitsune-light-orange);
  padding: 0 10px;
  border-radius: 4px;
  font-size: 1.2rem;
  font-weight: bold;
}

.remove-tile {
  min-width: 44px;
  background: none;
  border: none;
  color: #666;
  font-size: 18px;
  padding: 0 5px;
}

.remove-tile:hover { color: #333; }

.setup-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 20px;
}

.start-game-btn {
  align-self: center;
  padding: 12px 24px;
  font-size: 16px;
  background-color: var(--kitsune-orange);
  color: white;
  border: none;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.start-game-btn:hover:not([disabled]) { background-color: var(--kitsune-dark-orange); }
.start-game-btn[disabled] { opacity: 0.5; cursor: not-allowed; }

.secondary-btn {
  padding: 12px 24px;
  font-size: 16px;
  background-color: #f0f0f0;
  color: #444;
  border: none;
  border-radius: 4px;
}

.secondary-btn[disabled] { opacity: 0.5; cursor: not-allowed; }

/* Manche : titre, barre de temps, tuiles, boutons d'action, zone d'expression */
.target-word { font-size: 24px; font-weight: bold; margin: 10px 0 0; }

.timer-container { display: flex; flex-direction: column; gap: 5px; }

.timer { font-size: 20px; color: #666; text-align: center; }

.progress-bar-container {
  width: 100%;
  height: 10px;
  background-color: #e0e0e0;
  border-radius: 5px;
  overflow: hidden;
}

.progress-bar { height: 100%; transition: width 1s linear, background-color 1s ease; }

.letters {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}

/* Tuile cliquable : la case est cachée au-dessus de la tuile, qui garde l'habillage des chiffres */
.letters-tile { position: relative; display: block; cursor: pointer; }

.letters-tile span {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 74px;
  padding: 18px;
  font-size: 32px;
  font-weight: bold;
  border: 2px solid #ddd;
  border-radius: 8px;
  background: white;
  transition: all 0.2s ease;
}

/* z-index : la case reste au-dessus de la tuile pour recevoir le clic */
.letters-tile input {
  position: absolute;
  z-index: 1;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  opacity: 0;
  cursor: inherit;
}

.letters-tile:not(:has(input:disabled)):hover span {
  border-color: var(--kitsune-orange);
  transform: translateY(-2px);
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.1);
}

.letters-tile:has(input:disabled) { cursor: not-allowed; }
.letters-tile:has(input:disabled) span { opacity: 0.6; background-color: #e0e0e0; border-color: #999; }
/* Lettre utilisée dans le mot : barrée et orange (après :disabled pour rester visible en fin de manche) */
.letters-tile:has(input:checked) span {
  background-color: var(--kitsune-light-orange);
  border-color: var(--kitsune-orange);
  color: white;
  text-decoration: line-through;
}
.letters-tile:has(input:focus-visible) span { outline: 3px solid var(--kitsune-dark-orange); outline-offset: 2px; }

.controls {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.game-button {
  position: relative;
  padding: 16px;
  font-size: 20px;
  border: 2px solid #ddd;
  border-radius: 8px;
  background: white;
  transition: background-color 0.2s, transform 0.2s;
}

.game-button:hover:not(:disabled) {
  border-color: var(--kitsune-orange);
  transform: translateY(-2px);
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.1);
}

.game-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  background-color: #e0e0e0;
  border-color: #999;
}

.control-button, .undo-button { background-color: #f0f0f0; color: #444; }
.validate-button { font-weight: bold; }

.key-hint {
  position: absolute;
  top: 3px;
  right: 3px;
  font-size: 10px;
  background-color: rgba(0, 0, 0, 0.1);
  color: var(--kitsune-dark);
  padding: 1px 3px;
  border-radius: 3px;
  opacity: 0.7;
  min-width: 12px;
  text-align: center;
}

.expression {
  background: #f0f0f0;
  padding: 15px;
  border-radius: 8px;
  text-align: right;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  margin-top: 10px;
}

.current-expression {
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid #ddd;
  font-size: 24px;
  font-weight: bold;
  color: #333;
  word-break: break-all;
}

/* Résultat : même bloc que les solutions des chiffres */
.solutions-display {
  margin-top: 20px;
  padding: 15px;
  background-color: #FFF5EB;
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.solutions-display h2 {
  color: #FF6B00;
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 1.5rem;
  text-align: left;
}

.best-result { margin-bottom: 20px; font-size: 18px; }

.solution-group { margin-bottom: 15px; }

.solution-group h3 {
  color: #FF6B00;
  font-size: 1.1rem;
  margin: 0 0 8px;
  text-align: left;
}

.solution-items { display: flex; flex-wrap: wrap; gap: 8px; }

.solution-item {
  border: 1px solid #E0E0E0;
  background-color: white;
  font-size: 16px;
  padding: 5px 10px;
  border-radius: 4px;
}

.dictionary-note { margin: 0; font-size: 0.75rem; color: #666; text-align: center; }

/* Téléphone : même largeur et mêmes marges que le jeu des chiffres */
@media (max-width: 480px) {
  .word-game {
    padding: 10px;
    margin: 0;
    border-radius: 0;
    max-width: 100%;
    width: 100%;
    box-sizing: border-box;
  }

  .game-area { gap: 10px; }

  .mode-options { flex-direction: column; align-items: center; }
  .mode-option { width: 100%; }

  .letters { gap: 8px; }
  .letters-tile span { min-height: 60px; padding: 14px 10px; font-size: 26px; }

  .game-button { padding: 14px; font-size: 18px; }
  .controls { gap: 8px; }

  .expression { min-height: 90px; padding: 10px; }
  .current-expression { font-size: 20px; }
}
</style>
