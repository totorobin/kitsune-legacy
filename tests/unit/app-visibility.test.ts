import {afterEach, describe, expect, it, vi} from 'vitest';
import {createApp, nextTick} from 'vue';
import App from '../../src/App.vue';

// Le worker de recherche de solutions n'existe pas dans jsdom : on le remplace par un faux finder.
vi.mock('../../src/utils/solutionFinder', async () => {
    const {computed, ref} = await import('vue');
    return {
        useSolutionFinder: () => ({
            search: () => {},
            foundSolutions: computed(() => []),
            isSearching: ref(false),
        }),
    };
});

// Vrai si l'élément, ou un de ses ancêtres, est masqué par display: none.
const estMasque = (element: Element) => element.closest('[style*="display: none"]') !== null;

const boutonJeu = (element: HTMLElement, nom: string) =>
    [...element.querySelectorAll('button')].find(button => button.textContent?.trim() === nom)!;

describe('choix du jeu affiché', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    it('n’affiche que le jeu sélectionné : les chiffres masquent les lettres et inversement', async () => {
        const element = document.createElement('div');
        document.body.appendChild(element);
        const app = createApp(App);
        app.mount(element);
        await nextTick();

        const plateau = element.querySelector('.game-board')!;
        expect(estMasque(plateau)).toBe(false);
        expect(element.querySelector('.word-game')).toBeNull();

        boutonJeu(element, 'Les lettres').click();
        await vi.waitFor(() => expect(element.querySelector('.word-game')).not.toBeNull());
        expect(estMasque(plateau)).toBe(true);
        expect(estMasque(element.querySelector('.word-game')!)).toBe(false);

        boutonJeu(element, 'Les chiffres').click();
        await nextTick();
        expect(estMasque(plateau)).toBe(false);
        expect(element.querySelector('.word-game')).toBeNull();

        app.unmount();
    });
});
