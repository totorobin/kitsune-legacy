export const LETTER_COUNT = 10;
export const WORD_GAME_TIME = 30;

const vowels = 'AAAAAAAEEEEEEEEEEEEIIIIOOOOOUUYY';
const consonants = 'BBCCCDDFFFFGGHHJKKLLLLLMMMMNNNNNNPPQRRRRRRSSSSSSTTTTTTVVWXZ';

export function normalizeWord(word: string): string {
    return word.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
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

export function drawLetters(vowelCount: number, random = Math.random): string[] {
    const count = Math.max(0, Math.min(LETTER_COUNT, Math.floor(vowelCount)));
    const draw = (pool: string) => pool[Math.floor(random() * pool.length)];
    return [
        ...Array.from({length: count}, () => draw(vowels)),
        ...Array.from({length: LETTER_COUNT - count}, () => draw(consonants))
    ];
}

export function findLongestWords(words: string[], letters: string[]): string[] {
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