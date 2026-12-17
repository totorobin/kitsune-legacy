import {describe, expect, it} from 'vitest';
import {canFormWord, drawLetters, findLongestWords, normalizeWord} from '../../src/utils/wordGame';

describe('le mot le plus long', () => {
    it('ignore les accents et respecte le nombre de lettres disponibles', () => {
        expect(normalizeWord('épeler')).toBe('EPELER');
        expect(canFormWord('épeler', ['E', 'P', 'E', 'L', 'E', 'R'])).toBe(true);
        expect(canFormWord('épeler', ['E', 'P', 'E', 'L', 'R'])).toBe(false);
        expect(canFormWord('e-p', ['E', 'P'])).toBe(false);
        expect(canFormWord('', ['E'])).toBe(false);
    });

    it('tire dix lettres dont le nombre de voyelles demandé', () => {
        const letters = drawLetters(4, () => 0);
        expect(letters).toEqual(['A', 'A', 'A', 'A', 'B', 'B', 'B', 'B', 'B', 'B']);
        expect(drawLetters(20, () => 0)).toHaveLength(10);
    });

    it('retourne uniquement les mots les plus longs réalisables, sans doublons', () => {
        expect(findLongestWords(['été', 'ete', 'étéé', 'thé', 'thés', 'xyz'], ['E', 'T', 'E', 'H']))
            .toEqual(['ETE', 'THE']);
        expect(findLongestWords(['xyz'], ['A'])).toEqual([]);
    });
});