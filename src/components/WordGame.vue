<script setup lang="ts">
import {computed, onUnmounted, ref} from 'vue';
import words from 'an-array-of-french-words';
import {canFormWord, drawLetters, findLongestWords, normalizeWord, WORD_GAME_TIME} from '../utils/wordGame';

const vowelCount = ref(4);
const letters = ref<string[]>([]);
const answer = ref('');
const timeLeft = ref(WORD_GAME_TIME);
const phase = ref<'ready' | 'playing' | 'finished'>('ready');
let timer: ReturnType<typeof setInterval> | undefined;
let deadline = 0;

const dictionary = new Set(words.filter(word => /^[a-zà-ÿ]+$/i.test(word)).map(normalizeWord));
const valid = computed(() => canFormWord(answer.value.trim(), letters.value) && dictionary.has(normalizeWord(answer.value.trim())));
const solutions = computed(() => phase.value === 'finished' ? findLongestWords(words, letters.value) : []);

function finish() {
    if (timer) clearInterval(timer);
    timer = undefined;
    timeLeft.value = 0;
    phase.value = 'finished';
}

function start() {
    if (timer) clearInterval(timer);
    letters.value = drawLetters(vowelCount.value);
    answer.value = '';
    timeLeft.value = WORD_GAME_TIME;
    phase.value = 'playing';
    deadline = Date.now() + WORD_GAME_TIME * 1000;
    timer = setInterval(() => {
        timeLeft.value = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        if (timeLeft.value === 0) finish();
    }, 250);
}

onUnmounted(() => { if (timer) clearInterval(timer); });
</script>

<template>
  <section class="word-game">
    <h2>Le mot le plus long</h2>
    <p>Choisissez le nombre de voyelles, puis formez le mot le plus long en 30 secondes. Chaque lettre ne peut être utilisée qu'une fois ; les accents ne comptent pas.</p>
    <div class="setup">
      <label for="vowels">Nombre de voyelles :</label>
      <select id="vowels" v-model.number="vowelCount" :disabled="phase === 'playing'">
        <option v-for="count in 11" :key="count - 1" :value="count - 1">{{ count - 1 }}</option>
      </select>
      <button type="button" :disabled="phase === 'playing'" @click="start">{{ phase === 'ready' ? 'Commencer' : 'Nouvelle partie' }}</button>
    </div>
    <template v-if="phase !== 'ready'">
      <div class="letters" aria-label="Lettres tirées">
        <span v-for="(letter, index) in letters" :key="index">{{ letter }}</span>
      </div>
      <p v-if="phase === 'playing'" role="timer">Temps restant : {{ timeLeft }} s</p>
      <form @submit.prevent="finish">
        <label for="word-answer">Votre mot :</label>
        <input id="word-answer" v-model="answer" :disabled="phase !== 'playing'" autocomplete="off" />
        <button type="submit" :disabled="phase !== 'playing'">Valider</button>
      </form>
      <div v-if="phase === 'finished'" aria-live="polite">
        <p v-if="valid">Mot accepté : {{ normalizeWord(answer.trim()) }} — {{ normalizeWord(answer.trim()).length }} points.</p>
        <p v-else>Mot non accepté : vérifiez le tirage et le dictionnaire.</p>
        <p v-if="solutions.length">Meilleur{{ solutions.length > 1 ? 's' : '' }} mot{{ solutions.length > 1 ? 's' : '' }} ({{ solutions[0]?.length }} lettres) : {{ solutions.join(', ') }}</p>
        <p v-else>Aucun mot trouvé dans le dictionnaire pour ce tirage.</p>
      </div>
    </template>
    <p class="dictionary-note">Dictionnaire : an-array-of-french-words (liste libre, différente des dictionnaires de l'émission).</p>
  </section>
</template>

<style scoped>
.word-game { max-width: 700px; margin: auto; padding: 20px; background: var(--kitsune-light); border-radius: 12px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); }
h2 { text-align: center; }
.setup, form { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin: 20px 0; }
button, select, input { padding: 8px; font-size: 1rem; }
button { cursor: pointer; }
.letters { display: flex; flex-wrap: wrap; gap: 6px; }
.letters span { padding: 10px; min-width: 20px; text-align: center; background: var(--kitsune-orange-light); border-radius: 5px; font-size: 1.3rem; font-weight: bold; }
.dictionary-note { font-size: 0.8rem; }
</style>