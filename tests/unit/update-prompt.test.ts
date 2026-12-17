import {afterEach, describe, expect, it, vi} from 'vitest';
import {createApp, nextTick} from 'vue';
import UpdatePrompt from '../../src/components/UpdatePrompt.vue';

// Le module virtuel est fourni par vite-plugin-pwa à la compilation : on le remplace par un faux.
const pwa = await vi.hoisted(async () => {
    const {ref} = await import('vue');
    return {
        needRefresh: ref(false),
        updateServiceWorker: vi.fn(),
        options: {} as {onRegisteredSW?: (swUrl: string, registration?: {update: () => Promise<void>}) => void},
    };
});

vi.mock('virtual:pwa-register/vue', () => ({
    useRegisterSW: (options: typeof pwa.options) => {
        pwa.options = options;
        return {needRefresh: pwa.needRefresh, offlineReady: pwa.needRefresh, updateServiceWorker: pwa.updateServiceWorker};
    },
}));

function monter() {
    const element = document.createElement('div');
    document.body.appendChild(element);
    const app = createApp(UpdatePrompt);
    app.mount(element);
    return {element, app};
}

const bouton = (element: HTMLElement, texte: string) =>
    [...element.querySelectorAll('button')].find(button => button.textContent?.trim() === texte)!;

describe('invitation à la mise à jour de l’application', () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.clearAllMocks();
        pwa.needRefresh.value = false;
        document.body.innerHTML = '';
    });

    it('n’affiche rien tant qu’aucune nouvelle version n’attend', () => {
        const {element, app} = monter();
        expect(element.querySelector('.update-prompt')).toBeNull();
        app.unmount();
    });

    it('signale la nouvelle version et active la mise à jour au clic', async () => {
        const {element, app} = monter();
        pwa.needRefresh.value = true;
        await nextTick();
        expect(element.querySelector('[role="status"]')!.textContent).toContain('Une nouvelle version de Kitsune est disponible.');
        bouton(element, 'Mettre à jour').click();
        expect(pwa.updateServiceWorker).toHaveBeenCalledWith(true);
        app.unmount();
    });

    it('« Plus tard » masque la bannière sans recharger l’application', async () => {
        const {element, app} = monter();
        pwa.needRefresh.value = true;
        await nextTick();
        bouton(element, 'Plus tard').click();
        await nextTick();
        expect(element.querySelector('.update-prompt')).toBeNull();
        expect(pwa.updateServiceWorker).not.toHaveBeenCalled();
        app.unmount();
    });

    it('demande une vérification de mise à jour toutes les heures, arrêtée au démontage', () => {
        vi.useFakeTimers();
        const update = vi.fn().mockResolvedValue(undefined);
        const {app} = monter();
        pwa.options.onRegisteredSW?.('/sw.js', {update});
        vi.advanceTimersByTime(59 * 60 * 1000);
        expect(update).not.toHaveBeenCalled();
        vi.advanceTimersByTime(60 * 1000);
        expect(update).toHaveBeenCalledTimes(1);
        app.unmount();
        expect(vi.getTimerCount()).toBe(0);
    });
});
