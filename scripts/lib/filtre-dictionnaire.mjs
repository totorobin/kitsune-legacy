// Filtre le lexique Lexique 3 (CC BY-SA 4.0, http://www.lexique.org) selon les règles du jeu
// « Le mot le plus long » de l'émission « Des chiffres et des lettres ».
//
// Entrées :
// - lignes : [{ortho, cgram, infover}]  une entrée de Lexique 3 par ligne (une forme fléchie par ligne)
// - noms   : {mot: codes}               noms propres connus (liste de @langle/fr, dérivée du Wiktionnaire)
//
// Règles appliquées :
// - seules les lettres de A à Z comptent : accents retirés, œ → oe, æ → ae ;
//   trait d'union, apostrophe et espace sont écartés (un tirage ne contient que des lettres) ;
// - entre 2 et 10 lettres (un tirage compte dix tuiles) ;
// - pas de verbes conjugués : une entrée verbale ou auxiliaire n'est retenue qu'à l'infinitif ou au participe ;
// - pas de noms propres : un mot de la liste des noms propres est écarté, sauf s'il a aussi une lecture
//   non nominale (adjectif, verbe, adverbe...) ;
// - pas de symboles ni de catégories vides.
//
// Limites : Lexique 3 ne marque ni les noms propres ni les sigles, et il date de 2019 (livres et sous-titres).
// Les sigles et les noms propres qui y figurent passent donc le filtre, sauf s'ils sont dans la liste de noms.

export const LONGUEUR_MIN = 2;
export const LONGUEUR_MAX = 10;

const CATEGORIES_VIDES = new Set(['', '=']);

export function normaliser(mot) {
    return mot
        .toLowerCase()
        .replace(/œ/g, 'oe')
        .replace(/æ/g, 'ae')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

// Catégories de base d'une entrée : « ADJ:num » → ADJ ; « NOM,AUX,VER » → NOM, AUX, VER
function categoriesDe(cgram) {
    return cgram
        .split(',')
        .map(categorie => categorie.split(':')[0])
        .filter(categorie => !CATEGORIES_VIDES.has(categorie));
}

// Forme conjuguée : une entrée verbale ou auxiliaire sans lecture d'infinitif ou de participe.
// Le champ infover peut en lister plusieurs, séparées par « ; » (ex. « ind:pre:2p;inf; » pour abandonner).
function estFormeConjuguee(categories, infover) {
    const verbale = categories.includes('VER') || categories.includes('AUX');
    return verbale && !infover.split(';').some(lecture => /^(inf|par)/.test(lecture));
}

export function construireDictionnaire({lignes, noms}) {
    const nomsNormalises = new Set(Object.keys(noms).map(normaliser));
    // mot normalisé → true si au moins une de ses entrées n'est pas un nom
    const lectures = new Map();

    for (const {ortho, cgram = '', infover = ''} of lignes) {
        const categories = categoriesDe(cgram);
        if (categories.length === 0 || estFormeConjuguee(categories, infover)) continue;
        const mot = normaliser(ortho ?? '');
        if (!/^[a-z]+$/.test(mot) || mot.length < LONGUEUR_MIN || mot.length > LONGUEUR_MAX) continue;
        const nonNominale = categories.some(categorie => categorie !== 'NOM');
        lectures.set(mot, (lectures.get(mot) ?? false) || nonNominale);
    }

    return [...lectures]
        .filter(([mot, nonNominale]) => nonNominale || !nomsNormalises.has(mot))
        .map(([mot]) => mot.toUpperCase())
        .sort();
}
