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

// Meilleurs mots : les plus longs d'abord, puis par ordre alphabétique, sans doublon.
// La liste compte au moins `minimum` mots si le dictionnaire en offre autant : après ce seuil,
// elle n'accepte que des mots de même longueur que le dernier, pour ne pas couper un groupe.
export const BEST_WORDS_MINIMUM = 10;

export function findBestWords(words: readonly string[], letters: string[], minimum = BEST_WORDS_MINIMUM): string[] {
    const realisables = new Set<string>();
    for (const word of words) {
        const normalized = normalizeWord(word);
        if (normalized.length > letters.length || !canFormWord(normalized, letters)) continue;
        realisables.add(normalized);
    }
    const classes = [...realisables].sort((a, b) => b.length - a.length || (a < b ? -1 : a > b ? 1 : 0));
    const resultat: string[] = [];
    for (const mot of classes) {
        const dernier = resultat[resultat.length - 1];
        if (resultat.length >= minimum && dernier !== undefined && mot.length < dernier.length) break;
        resultat.push(mot);
    }
    return resultat;
}
