<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import GameBoard from './components/GameBoard.vue'
import AppHeader from './components/AppHeader.vue'
import UpdatePrompt from './components/UpdatePrompt.vue'

const WordGame = defineAsyncComponent(() => import('./components/WordGame.vue'))

const game = ref<'numbers' | 'letters'>('numbers')
</script>

<template>
    <AppHeader />
    <nav class="game-selector" aria-label="Choix du jeu">
      <button type="button" :aria-pressed="game === 'numbers'" @click="game = 'numbers'">Les chiffres</button>
      <button type="button" :aria-pressed="game === 'letters'" @click="game = 'letters'">Les lettres</button>
    </nav>
    <!-- v-show doit porter sur un élément : GameBoard a une racine fragmentée (slot) qui ignorerait la directive.
         Le jeu des chiffres reste monté (une partie lancée continue) mais masqué. -->
    <div v-show="game === 'numbers'">
      <GameBoard :active="game === 'numbers'" />
    </div>
    <WordGame v-if="game === 'letters'" />
    <UpdatePrompt />
</template>

<style>
.game-selector {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 20px;
}

.game-selector button {
  min-height: 44px;
  padding: 10px 18px;
  cursor: pointer;
  border: 2px solid var(--kitsune-orange);
  border-radius: 8px;
  background: white;
  color: var(--kitsune-orange);
}

.game-selector button[aria-pressed="true"] {
  background: var(--kitsune-orange);
  color: white;
}

/* Styles responsifs pour mobile */
@media (max-width: 480px) {
  .game-title {
    font-size: 2.2rem;
    margin: 0;
  }
}
</style>