import {describe, expect, it} from 'vitest';
import {BAG, canFormWord, drawLetters, findLongestWords, normalizeWord, tirerTuile} from '../../src/utils/wordGame';

describe('le mot le plus long', () => {
    it('ignore les accents et les ligatures, et respecte le nombre de lettres disponibles', () => {
        expect(normalizeWord('épeler')).toBe('EPELER');
        expect(normalizeWord('cœur')).toBe('COEUR');
        expect(canFormWord('épeler', ['E', 'P', 'E', 'L', 'E', 'R'])).toBe(true);
        expect(canFormWord('épeler', ['E', 'P', 'E', 'L', 'R'])).toBe(false);
        expect(canFormWord('e-p', ['E', 'P'])).toBe(false);
        expect(canFormWord('', ['E'])).toBe(false);
    });

    it('compose le sac de 32 voyelles et 59 consonnes, chaque exemplaire ayant son identifiant', () => {
        expect(BAG.filter(tuile => tuile.vowel)).toHaveLength(32);
        expect(BAG.filter(tuile => !tuile.vowel)).toHaveLength(59);
        expect(new Set(BAG.map(tuile => tuile.id)).size).toBe(BAG.length);
    });

    it('tire une tuile du type demandé parmi les tuiles disponibles', () => {
        expect(tirerTuile(BAG, true, () => 0)?.letter).toBe('A');
        expect(tirerTuile(BAG.filter(tuile => !tuile.vowel), true)).toBeUndefined();
        expect(tirerTuile([], false)).toBeUndefined();
    });

    it('tire dix lettres dont le nombre de voyelles demandé, sans dépasser les exemplaires du sac', () => {
        expect(drawLetters(4, () => 0)).toEqual(['A', 'A', 'A', 'A', 'B', 'B', 'C', 'C', 'C', 'D']);
        expect(drawLetters(10, () => 0)).toEqual(['A', 'A', 'A', 'A', 'A', 'A', 'A', 'E', 'E', 'E']);
        expect(drawLetters(20, () => 0)).toHaveLength(10);
    });

    it('retourne uniquement les mots les plus longs réalisables, sans doublons', () => {
        expect(findLongestWords(['été', 'ete', 'étéé', 'thé', 'thés', 'xyz'], ['E', 'T', 'E', 'H']))
            .toEqual(['ETE', 'THE']);
        expect(findLongestWords(['xyz'], ['A'])).toEqual([]);
    });
});
