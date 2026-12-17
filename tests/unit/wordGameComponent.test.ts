import {afterEach, describe, expect, it, vi} from 'vitest';
import {createApp, nextTick} from 'vue';
import WordGame from '../../src/components/WordGame.vue';

describe('écran du mot le plus long', () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    it('termine la manche au bout de 30 secondes et permet de rejouer', async () => {
        vi.useFakeTimers();
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const element = document.createElement('div');
        document.body.appendChild(element);
        const app = createApp(WordGame);
        app.mount(element);
        element.querySelector('button')!.click();
        await nextTick();
        expect(element.querySelectorAll('.letters span')).toHaveLength(10);
        expect(element.textContent).toContain('Temps restant : 30 s');
        vi.advanceTimersByTime(30000);
        await nextTick();
        expect(element.textContent).toContain('Mot non accepté');
        expect(element.querySelector('input')!.disabled).toBe(true);
        element.querySelector('button')!.click();
        await nextTick();
        expect(element.textContent).toContain('Temps restant : 30 s');
        app.unmount();
        expect(vi.getTimerCount()).toBe(0);
    });
});