<script setup lang="ts">
import {onBeforeUnmount} from 'vue';
import {useRegisterSW} from 'virtual:pwa-register/vue';

// Une application laissée ouverte ne recharge pas sa page : on demande une vérification toutes les heures.
const VERIFICATION_MS = 60 * 60 * 1000;
let verification: ReturnType<typeof setInterval> | undefined;

// Mode 'prompt' : la nouvelle version est installée mais attend ; l'utilisateur choisit quand l'activer.
const {needRefresh, updateServiceWorker} = useRegisterSW({
  immediate: true,
  onRegisteredSW(_swUrl, registration) {
    if (!registration) return;
    verification = setInterval(() => {
      registration.update().catch(() => {});
    }, VERIFICATION_MS);
  },
});

onBeforeUnmount(() => {
  if (verification) clearInterval(verification);
});

function reporter() {
  needRefresh.value = false;
}
</script>

<template>
  <div v-if="needRefresh" class="update-prompt" role="status" aria-live="polite">
    <p>Une nouvelle version de Kitsune est disponible.</p>
    <div class="update-prompt-actions">
      <button type="button" class="update-prompt-primary" @click="updateServiceWorker(true)">Mettre à jour</button>
      <button type="button" @click="reporter">Plus tard</button>
    </div>
  </div>
</template>

<style scoped>
.update-prompt {
  position: fixed;
  left: 50%;
  bottom: 20px;
  transform: translateX(-50%);
  z-index: 1100;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 16px;
  width: min(92vw, 520px);
  box-sizing: border-box;
  padding: 14px 18px;
  background: var(--kitsune-light);
  border: 2px solid var(--kitsune-orange);
  border-radius: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.2);
  color: var(--kitsune-dark);
}

.update-prompt p {
  margin: 0;
  font-weight: bold;
}

.update-prompt-actions {
  display: flex;
  gap: 10px;
}

.update-prompt button {
  min-height: 44px;
  padding: 8px 14px;
  font-size: 1rem;
  cursor: pointer;
  border: 2px solid var(--kitsune-orange);
  border-radius: 8px;
  background: white;
}

.update-prompt button.update-prompt-primary {
  background: var(--kitsune-orange);
  color: white;
  font-weight: bold;
}
</style>
