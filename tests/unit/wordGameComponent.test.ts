import {afterEach, describe, expect, it, vi} from 'vitest';
import {createApp, nextTick} from 'vue';
import WordGame from '../../src/components/WordGame.vue';

function monter() {
    const element = document.createElement('div');
    document.body.appendChild(element);
    const app = createApp(WordGame);
    app.mount(element);
    return {element, app};
}

// Libellé d'un bouton : son premier nœud texte (le raccourci clavier, s'il est affiché, est un sous-élément)
const bouton = (element: HTMLElement, texte: string) =>
    [...element.querySelectorAll('button')].find(button => button.firstChild?.textContent?.trim() === texte)!;

// Alphabet du mode manuel (une tuile par lettre, compteur) et lettres choisies (cliquables pour retirer)
const lettres = (element: HTMLElement) => [...element.querySelectorAll<HTMLButtonElement>('.tile-option')];
const lettreBouton = (element: HTMLElement, lettre: string) =>
    lettres(element).find(button => button.querySelector('strong')?.textContent === lettre)!;
const tirageBoutons = (element: HTMLElement) => [...element.querySelectorAll<HTMLButtonElement>('.selected-tile .remove-tile')];

// Tuiles cliquables pendant la manche
const tuileCases = (element: HTMLElement) => [...element.querySelectorAll<HTMLInputElement>('.letters-tile input')];

// Lettres affichées : tirage (setup) ou tuiles de la manche
const tuiles = (element: HTMLElement) => [...element.querySelectorAll('.lettre')].map(span => span.textContent);

// Mot en cours : zone d'expression (vide tant qu'aucune lettre n'est dans le mot)
const motSaisi = (element: HTMLElement) => (element.querySelector('#word-answer')?.textContent ?? '').trim();

async function choisirMode(element: HTMLElement, libelle: string) {
    const radio = [...element.querySelectorAll<HTMLInputElement>('input[type="radio"]')]
        .find(input => input.parentElement?.textContent?.includes(libelle))!;
    radio.click();
    await nextTick();
}

async function cliquer(element: HTMLElement, texte: string) {
    bouton(element, texte).click();
    await nextTick();
}

async function basculer(input: HTMLInputElement) {
    input.click();
    await nextTick();
}

async function cliquerLettre(element: HTMLElement, lettre: string) {
    lettreBouton(element, lettre).click();
    await nextTick();
}

// Touche du clavier : la manche écoute la fenêtre, l'événement remonte donc depuis le corps de page
async function touche(key: string, init: KeyboardEventInit = {}, cible: EventTarget = document.body) {
    cible.dispatchEvent(new KeyboardEvent('keydown', {key, bubbles: true, ...init}));
    await nextTick();
}

describe('écran du mot le plus long', () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    it('mode aléatoire : tire les lettres, termine la manche au bout de 30 secondes et permet de rejouer', async () => {
        vi.useFakeTimers();
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const {element, app} = monter();
        await cliquer(element, 'Commencer');
        expect(tuiles(element)).toHaveLength(10);
        expect(element.textContent).toContain('Temps restant: 30s');
        vi.advanceTimersByTime(30000);
        await nextTick();
        expect(element.textContent).toContain('Mot non accepté');
        expect(tuileCases(element).every(input => input.disabled)).toBe(true);
        await cliquer(element, 'Nouvelle partie');
        expect(element.querySelector('.letters')).toBeNull();
        expect(bouton(element, 'Commencer')).toBeDefined();
        app.unmount();
        expect(vi.getTimerCount()).toBe(0);
    });

    it('accepte un mot du dictionnaire formé en cliquant les lettres tirées', async () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const {element, app} = monter();
        await cliquer(element, 'Commencer');
        expect(tuiles(element)).toEqual(['A', 'A', 'A', 'A', 'B', 'B', 'C', 'C', 'C', 'D']);
        // B, A puis C
        for (const index of [4, 0, 6]) await basculer(tuileCases(element)[index]);
        expect(motSaisi(element)).toBe('BAC');
        await cliquer(element, 'Valider');
        expect(element.textContent).toContain('Mot accepté : BAC — 3 points.');
        app.unmount();
    });

    it('un clic ajoute la lettre au mot et la barre, un second clic la retire du mot', async () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const {element, app} = monter();
        await cliquer(element, 'Commencer');
        const tuile = tuileCases(element);

        await basculer(tuile[0]);
        await basculer(tuile[4]);
        expect(motSaisi(element)).toBe('AB');
        expect(tuile[0].checked).toBe(true);

        await basculer(tuile[0]);
        expect(motSaisi(element)).toBe('B');
        expect(tuile[0].checked).toBe(false);
        expect(tuile[4].checked).toBe(true);
        app.unmount();
    });

    it('le mot ne se saisit pas au clavier : il ne se construit qu’avec les lettres cliquées', async () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const {element, app} = monter();
        await cliquer(element, 'Commencer');
        // Seules les cases des tuiles existent : aucun champ de saisie de texte
        expect(element.querySelectorAll('input:not([type="checkbox"])')).toHaveLength(0);
        app.unmount();
    });

    it('« Effacer » décoche toutes les lettres', async () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const {element, app} = monter();
        await cliquer(element, 'Commencer');
        await basculer(tuileCases(element)[0]);
        await basculer(tuileCases(element)[4]);
        await cliquer(element, 'Effacer');
        expect(motSaisi(element)).toBe('');
        expect(tuileCases(element).every(input => !input.checked)).toBe(true);
        app.unmount();
    });

    it('mode semi-aléatoire : chaque tirage prend une voyelle ou une consonne, sans remettre la tuile dans le sac', async () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const {element, app} = monter();
        await choisirMode(element, 'Semi-aléatoire');
        await cliquer(element, 'Tirer une voyelle');
        await cliquer(element, 'Tirer une voyelle');
        await cliquer(element, 'Tirer une consonne');
        expect(tuiles(element)).toEqual(['A', 'A', 'B']);
        expect(bouton(element, 'Lancer la manche').disabled).toBe(true);
        for (let index = 0; index < 7; index++) await cliquer(element, 'Tirer une consonne');
        expect(tuiles(element)).toEqual(['A', 'A', 'B', 'B', 'C', 'C', 'C', 'D', 'D', 'F']);
        expect(bouton(element, 'Tirer une voyelle').disabled).toBe(true);
        await cliquer(element, 'Lancer la manche');
        expect(element.textContent).toContain('Temps restant: 30s');
        app.unmount();
    });

    it('mode manuel : un clic sur une lettre l’ajoute au tirage, autant de fois qu’elle figure dans le sac', async () => {
        const {element, app} = monter();
        await choisirMode(element, 'Manuel');
        expect(lettres(element)).toHaveLength(26);
        expect(bouton(element, 'Lancer la manche').disabled).toBe(true);

        // Trois A (sept exemplaires dans le sac) puis un Z (un seul exemplaire)
        for (let clic = 0; clic < 3; clic++) await cliquerLettre(element, 'A');
        expect(tuiles(element)).toEqual(['A', 'A', 'A']);
        expect(lettreBouton(element, 'A').querySelector('.selection-count')?.textContent).toBe('3');
        await cliquerLettre(element, 'Z');
        expect(lettreBouton(element, 'Z').disabled).toBe(true);
        // Le Z épuisé ne s’ajoute plus
        await cliquerLettre(element, 'Z');
        expect(tirageBoutons(element)).toHaveLength(4);
        app.unmount();
    });

    it('mode manuel : une lettre du tirage se retire d’un clic, et le tirage s’arrête à dix lettres', async () => {
        const {element, app} = monter();
        await choisirMode(element, 'Manuel');
        // Deux E, un A, deux B, trois C et deux D
        for (const lettre of ['E', 'E', 'A', 'B', 'B', 'C', 'C', 'C', 'D', 'D']) await cliquerLettre(element, lettre);
        expect(element.textContent).toContain('Lettres choisies : 10 / 10');
        expect(lettres(element).every(button => button.disabled)).toBe(true);
        expect(bouton(element, 'Lancer la manche').disabled).toBe(false);

        // Retirer le premier E libère une place : les lettres redeviennent disponibles
        tirageBoutons(element)[0].click();
        await nextTick();
        expect(element.textContent).toContain('Lettres choisies : 9 / 10');
        expect(lettreBouton(element, 'E').disabled).toBe(false);
        expect(lettreBouton(element, 'Z').disabled).toBe(false);
        expect(bouton(element, 'Lancer la manche').disabled).toBe(true);

        // Recliquer E l’ajoute en dernier
        await cliquerLettre(element, 'E');
        await cliquer(element, 'Lancer la manche');
        expect(tuiles(element)).toEqual(['E', 'A', 'B', 'B', 'C', 'C', 'C', 'D', 'D', 'E']);
        expect(element.textContent).toContain('Temps restant: 30s');
        app.unmount();
    });

    it('mode manuel : « Recommencer le tirage » vide les choix et remet les compteurs à zéro', async () => {
        const {element, app} = monter();
        await choisirMode(element, 'Manuel');
        await cliquerLettre(element, 'A');
        await cliquerLettre(element, 'A');
        await cliquer(element, 'Recommencer le tirage');
        expect(tirageBoutons(element)).toHaveLength(0);
        expect(element.querySelector('.selection-count')).toBeNull();
        expect(lettres(element).every(button => !button.disabled)).toBe(true);
        app.unmount();
    });

    it('à la fin de la manche, la liste des meilleurs mots en compte au moins dix, du plus long au plus court', async () => {
        vi.useFakeTimers();
        const {element, app} = monter();
        await choisirMode(element, 'Manuel');
        for (const lettre of ['E', 'R', 'A', 'T', 'I', 'S', 'N', 'O', 'L', 'U']) await cliquerLettre(element, lettre);
        await cliquer(element, 'Lancer la manche');
        vi.advanceTimersByTime(30000);
        await nextTick();
        const mots = [...element.querySelectorAll('.solution-item')].map(item => item.textContent?.trim() ?? '');
        expect(mots.length).toBeGreaterThanOrEqual(10);
        const longueurs = mots.map(mot => mot.length);
        expect(longueurs).toEqual([...longueurs].sort((a, b) => b - a));
        expect(element.textContent).toContain('Meilleurs mots');

        // Un groupe par longueur : chaque titre annonce sa longueur et son nombre de mots, et les groupes
        // mis bout à bout redonnent la liste complète
        const groupes = [...element.querySelectorAll('.solution-group')];
        const motsParGroupe = groupes.map(groupe => [...groupe.querySelectorAll('.solution-item')].map(item => item.textContent?.trim() ?? ''));
        motsParGroupe.forEach((motsDuGroupe, index) => {
            expect(new Set(motsDuGroupe.map(mot => mot.length)).size).toBe(1);
            const titre = groupes[index].querySelector('h3')?.textContent?.trim();
            expect(titre).toBe(`${motsDuGroupe[0].length} lettres (${motsDuGroupe.length})`);
        });
        expect(motsParGroupe.flat()).toEqual(mots);
        app.unmount();
    });
});

describe('écran du mot le plus long : clavier', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    // Tirage : A A A A B B C C C D
    async function monterEnManche() {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const monte = monter();
        await cliquer(monte.element, 'Commencer');
        return monte;
    }

    it('taper une lettre ajoute son prochain exemplaire libre, comme un clic sur une tuile libre', async () => {
        const {element, app} = await monterEnManche();
        await touche('b');
        await touche('a');
        await touche('b');
        expect(motSaisi(element)).toBe('BAB');
        expect(tuileCases(element).map(input => input.checked)).toEqual([true, false, false, false, true, true, false, false, false, false]);
        // Plus de B libre : la touche n’ajoute rien
        await touche('b');
        expect(motSaisi(element)).toBe('BAB');
        app.unmount();
    });

    it('les accents sont ignorés : « à » tapé ajoute un A, « ç » un C', async () => {
        const {element, app} = await monterEnManche();
        await touche('à');
        await touche('ç');
        expect(motSaisi(element)).toBe('AC');
        app.unmount();
    });

    it('Retour arrière retire la dernière lettre du mot, Échap efface le mot', async () => {
        const {element, app} = await monterEnManche();
        await touche('b');
        await touche('a');
        await touche('c');
        await touche('Backspace');
        expect(motSaisi(element)).toBe('BA');
        await touche('Backspace');
        expect(motSaisi(element)).toBe('B');
        await touche('a');
        await touche('Escape');
        expect(motSaisi(element)).toBe('');
        expect(tuileCases(element).every(input => !input.checked)).toBe(true);
        app.unmount();
    });

    it('Entrée valide le mot tapé', async () => {
        const {element, app} = await monterEnManche();
        await touche('b');
        await touche('a');
        await touche('c');
        await touche('Enter');
        expect(element.textContent).toContain('Mot accepté : BAC — 3 points.');
        app.unmount();
    });

    it('Ctrl, Alt, Meta et la répétition automatique d’une touche sont ignorés', async () => {
        const {element, app} = await monterEnManche();
        await touche('a', {ctrlKey: true});
        await touche('a', {altKey: true});
        await touche('a', {metaKey: true});
        await touche('a', {repeat: true});
        expect(motSaisi(element)).toBe('');
        await touche('a');
        expect(motSaisi(element)).toBe('A');
        app.unmount();
    });

    it('Entrée sur un bouton garde l’action du bouton : la manche ne se termine pas', async () => {
        const {element, app} = await monterEnManche();
        await touche('b');
        await touche('Enter', {}, bouton(element, 'Effacer'));
        expect(element.textContent).toContain('Temps restant');
        expect(element.textContent).not.toContain('Mot accepté');
        expect(motSaisi(element)).toBe('B');
        app.unmount();
    });

    it('une fois la manche terminée, le clavier n’ajoute plus de lettre', async () => {
        const {element, app} = await monterEnManche();
        await touche('b');
        await touche('Enter');
        await touche('a');
        expect(motSaisi(element)).toBe('B');
        expect(tuileCases(element).every(input => input.disabled)).toBe(true);
        app.unmount();
    });

    it('le clavier cesse d’écouter quand l’écran est démonté', async () => {
        const {app} = await monterEnManche();
        const retrait = vi.spyOn(window, 'removeEventListener');
        app.unmount();
        expect(retrait).toHaveBeenCalledWith('keydown', expect.any(Function));
    });
});
