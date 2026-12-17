export const LETTER_COUNT = 10;
export const WORD_GAME_TIME = 30;

// Répartition du sac de lettres : chaque exemplaire est une tuile distincte.
const VOWELS = 'AAAAAAAEEEEEEEEEEEEIIIIOOOOOUUYY';
const CONSONANTS = 'BBCCCDDFFFFGGHHJKKLLLLLMMMMNNNNNNPPQRRRRRRSSSSSSTTTTTTVVWXZ';

export interface BagTile {
    id: number;
    letter: string;
    vowel: boolean;
}

export const BAG: readonly BagTile[] = [
    ...[...VOWELS].map((letter, index) => ({id: index, letter, vowel: true})),
    ...[...CONSONANTS].map((letter, index) => ({id: VOWELS.length + index, letter, vowel: false})),
];

export function normalizeWord(word: string): string {
    return word
        .replace(/œ/gi, 'oe')
        .replace(/æ/gi, 'ae')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase();
}

export function canFormWord(word: string, letters: string[]): boolean {
    const normalized = normalizeWord(word);
    if (!/^[A-Z]+$/.test(normalized)) return false;
    const remaining = letters.map(normalizeWord);
    for (const letter of normalized) {
        const index = remaining.indexOf(letter);
        if (index === -1) return false;
        remaining.splice(index, 1);
    }
    return true;
}

// Tire au hasard une tuile du type demandé parmi les tuiles encore disponibles (sans la retirer).
export function tirerTuile(disponibles: readonly BagTile[], voyelle: boolean, random = Math.random): BagTile | undefined {
    const candidates = disponibles.filter(tuile => tuile.vowel === voyelle);
    if (candidates.length === 0) return undefined;
    return candidates[Math.floor(random() * candidates.length)];
}

// Tirage aléatoire : `vowelCount` voyelles puis des consonnes, sans remettre les tuiles dans le sac.
export function drawLetters(vowelCount: number, random = Math.random): string[] {
    const count = Math.max(0, Math.min(LETTER_COUNT, Math.floor(vowelCount)));
    const tirees: BagTile[] = [];
    for (let index = 0; index < LETTER_COUNT; index++) {
        const disponibles = BAG.filter(tuile => !tirees.includes(tuile));
        const tuile = tirerTuile(disponibles, index < count, random);
        if (tuile) tirees.push(tuile);
    }
    return tirees.map(tuile => tuile.letter);
}

export function findLongestWords(words: readonly string[], letters: string[]): string[] {
    let longest = 0;
    const results: string[] = [];
    for (const word of words) {
        const normalized = normalizeWord(word);
        if (normalized.length < longest || normalized.length > letters.length || !canFormWord(normalized, letters)) continue;
        if (normalized.length > longest) {
            longest = normalized.length;
            results.length = 0;
        }
        if (!results.includes(normalized)) results.push(normalized);
    }
    return results.sort();
}
