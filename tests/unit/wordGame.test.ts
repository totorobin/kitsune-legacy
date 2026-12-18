import {describe, expect, it} from 'vitest';
import {DICTIONNAIRE} from '../../src/utils/dictionnaire';
import {BAG, canFormWord, drawLetters, findBestWords, normalizeWord, tirerTuile} from '../../src/utils/wordGame';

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

    it('classe les meilleurs mots du plus long au plus court, sans doublon ni mot non réalisable', () => {
        expect(findBestWords(['été', 'ete', 'étéé', 'thé', 'thés', 'xyz', 'et'], ['E', 'T', 'E', 'H'], 3))
            .toEqual(['ETE', 'THE', 'ET']);
    });

    it('termine le groupe de même longueur quand le minimum est atteint', () => {
        expect(findBestWords(['ab', 'ac', 'bad', 'cab', 'bed'], ['A', 'B', 'C', 'D', 'E'], 2))
            .toEqual(['BAD', 'BED', 'CAB']);
    });

    it('renvoie tous les mots réalisables quand il y en a moins que le minimum', () => {
        expect(findBestWords(['ab', 'xyz'], ['A', 'B'])).toEqual(['AB']);
        expect(findBestWords(['xyz'], ['A'])).toEqual([]);
    });

    it('avec le vrai dictionnaire, un tirage courant donne au moins dix mots, du plus long au plus court', () => {
        const mots = findBestWords(DICTIONNAIRE, ['E', 'R', 'A', 'T', 'I', 'S', 'N', 'O', 'L', 'U']);
        expect(mots.length).toBeGreaterThanOrEqual(10);
        const longueurs = mots.map(mot => mot.length);
        expect(longueurs).toEqual([...longueurs].sort((a, b) => b - a));
    });
});
