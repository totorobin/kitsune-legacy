<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref, watch} from 'vue';
import {
    BAG,
    type BagTile,
    canFormWord,
    drawLetters,
    findLongestWords,
    LETTER_COUNT,
    normalizeWord,
    tirerTuile,
    WORD_GAME_TIME,
} from '../utils/wordGame';
import {DICTIONNAIRE, DICTIONNAIRE_MOTS} from '../utils/dictionnaire';

type DrawMode = 'aleatoire' | 'semi' | 'manuel';

const MODES: {value: DrawMode; label: string}[] = [
    {value: 'aleatoire', label: 'Aléatoire (nombre de voyelles)'},
    {value: 'semi', label: 'Semi-aléatoire (voyelle ou consonne)'},
    {value: 'manuel', label: 'Manuel (choix des lettres)'},
];

// Alphabet proposé en mode manuel
const LETTRES = [...new Set(BAG.map(tuile => tuile.letter))].sort();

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

const valid = computed(() => canFormWord(answer.value, letters.value) && DICTIONNAIRE_MOTS.has(normalizeWord(answer.value)));
const solutions = computed(() => phase.value === 'finished' ? findLongestWords(DICTIONNAIRE, letters.value) : []);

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
        motIndices.value.pop();
    } else if (event.key === 'Escape') {
        effacerMot();
    } else if (event.key === 'Enter') {
        // Sur un bouton, Entrée déclenche déjà l'action du bouton (Valider, Effacer le mot)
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
    <h2>Le mot le plus long</h2>
    <p>Choisissez comment tirer les {{ LETTER_COUNT }} lettres, puis formez le mot le plus long en {{ WORD_GAME_TIME }} secondes. Chaque lettre ne peut être utilisée qu'une fois ; les accents ne comptent pas.</p>

    <fieldset class="modes" :disabled="phase === 'playing'">
      <legend>Mode de tirage</legend>
      <label v-for="option in MODES" :key="option.value">
        <input type="radio" name="mode-tirage" :value="option.value" v-model="mode" />
        {{ option.label }}
      </label>
    </fieldset>

    <div v-if="phase === 'setup' && mode === 'aleatoire'" class="setup">
      <label for="vowels">Nombre de voyelles :</label>
      <select id="vowels" v-model.number="vowelCount">
        <option v-for="count in LETTER_COUNT + 1" :key="count - 1" :value="count - 1">{{ count - 1 }}</option>
      </select>
      <button type="button" @click="demarrerAleatoire">Commencer</button>
    </div>

    <template v-if="phase === 'setup' && mode !== 'aleatoire'">
      <fieldset v-if="mode === 'manuel'" class="bag">
        <legend>Choix des lettres</legend>
        <p>Cliquez une lettre pour l'ajouter au tirage, autant de fois qu'elle figure dans le sac. Cliquez une lettre du tirage pour la retirer.</p>
        <div class="alphabet">
          <button v-for="lettre in LETTRES" :key="lettre" type="button" class="alphabet-lettre" :disabled="!peutAjouter(lettre)" @click="ajouterLettre(lettre)">
            <strong>{{ lettre }}</strong>
            <span v-if="nombreDans(lettre)" class="alphabet-compte">×{{ nombreDans(lettre) }}</span>
          </button>
        </div>
      </fieldset>

      <div v-else class="setup">
        <button type="button" :disabled="!peutTirer(true)" @click="tirerSemi(true)">Tirer une voyelle</button>
        <button type="button" :disabled="!peutTirer(false)" @click="tirerSemi(false)">Tirer une consonne</button>
      </div>

      <div class="setup">
        <p>{{ mode === 'manuel' ? 'Lettres choisies' : 'Lettres tirées' }} : {{ tirage.length }} / {{ LETTER_COUNT }}</p>
        <button type="button" :disabled="!tirageComplet" @click="lancerTirage">Lancer la manche</button>
        <button type="button" :disabled="tirage.length === 0" @click="viderTirage">Recommencer le tirage</button>
      </div>
    </template>

    <div v-if="phase === 'setup' && mode === 'manuel' && tirage.length" class="letters" aria-label="Lettres choisies">
      <button v-for="(tuile, index) in tirage" :key="tuile.id" type="button" :aria-label="`Retirer la lettre ${tuile.letter}`" @click="retirerLettre(index)">{{ tuile.letter }}</button>
    </div>
    <div v-else-if="phase === 'setup' && tirage.length" class="letters" aria-label="Lettres tirées">
      <span v-for="tuile in tirage" :key="tuile.id">{{ tuile.letter }}</span>
    </div>

    <template v-if="phase !== 'setup'">
      <div class="letters" role="group" aria-label="Lettres disponibles">
        <label v-for="(letter, index) in letters" :key="index" class="letters-tile">
          <input
            type="checkbox"
            :checked="motIndices.includes(index)"
            :disabled="phase !== 'playing'"
            @change="basculerLettre(index)"
          />
          <span>{{ letter }}</span>
        </label>
      </div>
      <p v-if="phase === 'playing'">Cliquez une lettre, ou tapez-la au clavier, pour l'ajouter au mot ; cliquez-la de nouveau pour la retirer. Retour arrière retire la dernière lettre, Échap efface le mot, Entrée valide.</p>
      <p v-if="phase === 'playing'" role="timer">Temps restant : {{ timeLeft }} s</p>
      <form @submit.prevent="finish">
        <label for="word-answer">Votre mot :</label>
        <input id="word-answer" :value="answer" readonly autocomplete="off" />
        <button type="button" :disabled="phase !== 'playing' || motIndices.length === 0" @click="effacerMot">Effacer le mot</button>
        <button type="submit" :disabled="phase !== 'playing'">Valider</button>
      </form>
      <div v-if="phase === 'finished'" aria-live="polite">
        <p v-if="valid">Mot accepté : {{ normalizeWord(answer) }} — {{ normalizeWord(answer).length }} points.</p>
        <p v-else>Mot non accepté : vérifiez le tirage et le dictionnaire.</p>
        <p v-if="solutions.length">Meilleur{{ solutions.length > 1 ? 's' : '' }} mot{{ solutions.length > 1 ? 's' : '' }} ({{ solutions[0]?.length }} lettres) : {{ solutions.join(', ') }}</p>
        <p v-else>Aucun mot trouvé dans le dictionnaire pour ce tirage.</p>
      </div>
      <button v-if="phase === 'finished'" type="button" @click="nouvellePartie">Nouvelle partie</button>
    </template>
    <p class="dictionary-note">Dictionnaire : lexique libre @langle/fr (Wiktionnaire, CC BY-SA 4.0), filtré selon les règles du jeu : pas de noms propres, ni de verbes conjugués, ni de sigles.</p>
  </section>
</template>

<style scoped>
.word-game { max-width: 700px; margin: auto; padding: 20px; background: var(--kitsune-light); border-radius: 12px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); }
h2 { text-align: center; }
.setup, form { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin: 20px 0; }
button, select, input { padding: 8px; font-size: 1rem; }
/* Cibles tactiles : au moins 44 px de haut (recommandation WCAG 2.5.5) */
button { cursor: pointer; min-height: 44px; touch-action: manipulation; }
.modes, .bag { margin: 16px 0; padding: 10px 14px; border: 1px solid var(--kitsune-orange); border-radius: 8px; }
.modes { display: flex; flex-wrap: wrap; gap: 8px 18px; }
.modes label { display: flex; align-items: center; gap: 6px; min-height: 44px; cursor: pointer; }
.modes input { padding: 0; }
.bag p { margin: 6px 0 10px; font-size: 0.9rem; }
.alphabet { display: grid; grid-template-columns: repeat(auto-fill, minmax(48px, 1fr)); gap: 6px; }
.alphabet-lettre { min-height: 48px; padding: 6px; border: 2px solid var(--kitsune-orange); border-radius: 8px; background: white; }
.alphabet-lettre:disabled { opacity: 0.4; cursor: default; }
.alphabet-compte { display: block; font-size: 0.75rem; color: var(--kitsune-dark-orange); }
.letters { display: flex; flex-wrap: wrap; gap: 6px; }
.letters button, .letters span { display: flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; padding: 10px; border: none; border-radius: 5px; background: var(--kitsune-light-orange); color: inherit; font-size: 1.3rem; font-weight: bold; }
@media (hover: hover) {
  .letters button:hover { text-decoration: line-through; }
}
/* Tuile cliquable : la case est cachée, la tuile barrée indique qu'elle est dans le mot */
.letters-tile { position: relative; cursor: pointer; }
/* z-index : la tuile cochée (opacity < 1) ne doit pas passer au-dessus de la case et recevoir le clic */
.letters-tile input { position: absolute; z-index: 1; inset: 0; opacity: 0; width: 100%; height: 100%; margin: 0; padding: 0; cursor: inherit; }
.letters-tile:has(input:disabled) { cursor: default; }
.letters-tile:has(input:focus-visible) { outline: 3px solid var(--kitsune-dark-orange); outline-offset: 2px; }
.letters-tile:has(input:checked) span { text-decoration: line-through; opacity: 0.45; }
.dictionary-note { font-size: 0.8rem; }
/* Petit écran (téléphone) : marges latérales, mot et boutons sur toute la largeur */
@media (max-width: 600px) {
  .word-game { margin: 0 12px; padding: 14px; }
  form label, form input { flex: 1 1 100%; }
  form input { min-width: 0; }
  form button { flex: 1 1 auto; }
}
</style>
