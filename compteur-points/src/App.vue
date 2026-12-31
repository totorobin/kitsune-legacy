<script setup>
import { computed, ref, watch } from 'vue'
import { addPlayer, changeScore, readPlayers, STORAGE_KEY } from './scores.js'

let initialPlayers = []
let storageUnavailable = false
try {
  initialPlayers = readPlayers(window.localStorage)
} catch {
  storageUnavailable = true
}
const players = ref(initialPlayers)
const name = ref('')
const saveError = ref(storageUnavailable)
const leader = computed(() => players.value.length ? Math.max(...players.value.map(player => player.score)) : 0)
const total = computed(() => players.value.reduce((sum, player) => sum + player.score, 0))

watch(players, value => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    saveError.value = false
  } catch {
    saveError.value = true
  }
}, { deep: true })

function add() {
  if (!name.value.trim()) return
  players.value = addPlayer(players.value, name.value, `${Date.now()}-${Math.random().toString(36).slice(2)}`)
  name.value = ''
}

function remove(player) {
  if (window.confirm(`Retirer ${player.name} de la partie ?`)) {
    players.value = players.value.filter(item => item.id !== player.id)
  }
}

function reset() {
  if (window.confirm('Remettre tous les scores à zéro ?')) {
    players.value = players.value.map(player => ({ ...player, score: 0 }))
  }
}
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <a class="brand" href="#" aria-label="Compteur, accueil"><span class="brand-mark">✳</span> compteur<span class="brand-dot">.</span></a>
      <span class="top-note"><span class="status-dot"></span> Votre tableau de scores</span>
    </header>

    <main>
      <section class="intro">
        <div class="eyebrow"><span></span> À VOUS DE JOUER</div>
        <h1>Les bons comptes<br><em>font les bons amis.</em></h1>
        <p>Une partie, des amis et un peu de compétition.<br class="desktop-break"> On s’occupe de compter les points.</p>
      </section>

      <section class="board" aria-labelledby="board-title">
        <div class="board-heading">
          <div><div class="section-label">LA PARTIE EN COURS <span>✦</span></div><h2 id="board-title">Tableau des scores</h2><p>Que le meilleur gagne !</p></div>
          <button class="reset" type="button" :disabled="!players.length" @click="reset"><span aria-hidden="true">↻</span> Remettre à zéro</button>
        </div>

        <form class="add-form" @submit.prevent="add">
          <label for="player-name">Ajouter une personne</label>
          <div class="input-row"><input id="player-name" v-model="name" maxlength="60" placeholder="Son prénom ou son petit nom..." autocomplete="off"><button type="submit" :disabled="!name.trim()"><span>＋</span> Ajouter <span class="button-long">une personne</span></button></div>
        </form>

        <p v-if="saveError" class="save-error" role="alert">Impossible d’enregistrer les scores sur cet appareil.</p>
        <div class="list-heading"><span>JOUEURS <b>{{ String(players.length).padStart(2, '0') }}</b></span><span>POINTS</span></div>
        <div v-if="!players.length" class="empty-state"><div class="empty-icon">✳</div><h3>La partie commence ici</h3><p>Ajoutez des personnes pour commencer<br>à compter les points.</p></div>
        <ul v-else class="players">
          <li v-for="(player, index) in players" :key="player.id" class="player">
            <div class="player-info"><div class="avatar" :class="`avatar-${index % 5}`">{{ player.name.charAt(0).toUpperCase() }}</div><div class="player-name">{{ player.name }} <span v-if="players.length > 1 && player.score === leader && leader > 0" class="leader">★ EN TÊTE</span></div></div>
            <div class="player-actions"><button class="score-button" type="button" :aria-label="`Retirer un point à ${player.name}`" @click="players = changeScore(players, player.id, -1)">−</button><span class="score" :aria-label="`${player.score} points`">{{ player.score }}</span><button class="score-button plus" type="button" :aria-label="`Ajouter un point à ${player.name}`" @click="players = changeScore(players, player.id, 1)">＋</button><button class="delete" type="button" :aria-label="`Supprimer ${player.name}`" @click="remove(player)">×</button></div>
          </li>
        </ul>
        <div class="board-footer"><span><span class="status-dot"></span> {{ saveError ? 'Sauvegarde indisponible' : 'Enregistré sur cet appareil' }}</span><span>{{ total }} point{{ total === 1 ? '' : 's' }} au total</span></div>
      </section>
      <div class="bottom-message"><span>✳</span> MOINS DE CALCULS, PLUS DE BONS MOMENTS <span>✳</span></div>
    </main>
    <footer>Fait pour jouer ensemble <span>♥</span></footer>
  </div>
</template>