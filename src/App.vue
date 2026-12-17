<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import GameBoard from './components/GameBoard.vue'
import AppHeader from './components/AppHeader.vue'

const WordGame = defineAsyncComponent(() => import('./components/WordGame.vue'))

const game = ref<'numbers' | 'letters'>('numbers')
</script>

<template>
    <AppHeader />
    <nav class="game-selector" aria-label="Choix du jeu">
      <button type="button" :aria-pressed="game === 'numbers'" @click="game = 'numbers'">Les chiffres</button>
      <button type="button" :aria-pressed="game === 'letters'" @click="game = 'letters'">Les lettres</button>
    </nav>
    <GameBoard v-show="game === 'numbers'" :active="game === 'numbers'" />
    <WordGame v-if="game === 'letters'" />
</template>

<style>
.game-selector {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 20px;
}

.game-selector button {
  padding: 10px 18px;
  cursor: pointer;
  border: 2px solid var(--kitsune-orange);
  border-radius: 8px;
  background: white;
}

.game-selector button[aria-pressed="true"] {
  background: var(--kitsune-orange-light);
}

/* Styles responsifs pour mobile */
@media (max-width: 480px) {
  .game-title {
    font-size: 2.2rem;
    margin: 0;
  }
}
</style>