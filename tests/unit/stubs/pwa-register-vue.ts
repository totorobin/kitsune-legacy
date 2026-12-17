import {ref} from 'vue';

// Remplace le module virtuel de vite-plugin-pwa (absent hors build) : par défaut, aucune mise à jour n'est en attente.
// Les tests qui veulent simuler une mise à jour le remplacent avec vi.mock.
export function useRegisterSW() {
    return {
        needRefresh: ref(false),
        offlineReady: ref(false),
        updateServiceWorker: async () => {},
    };
}
