// Filtre le lexique Lexique 3 (CC BY-SA 4.0, http://www.lexique.org) selon les règles du jeu
// « Le mot le plus long » de l'émission « Des chiffres et des lettres ».
//
// Entrées :
// - lignes  : [{ortho, cgram, infover}]  une entrée de Lexique 3 par ligne (une forme fléchie par ligne)
// - noms    : {mot: codes}               noms propres connus (liste de @langle/fr, dérivée du Wiktionnaire)
// - communs : Set de mots normalisés      mots courants de Wiktionnaire (nom, adjectif, verbe, adverbe)
// - rejets  : Set de mots normalisés      sigles et coquilles écartés à la main (voir rejets-dictionnaire.mjs)
// - acceptions : Set de mots normalisés   mots courants aussi prénoms, admis à la main (voir rejets-dictionnaire.mjs)
//
// Règles appliquées :
// - seules les lettres de A à Z comptent : accents retirés, œ → oe, æ → ae ;
//   trait d'union, apostrophe et espace sont écartés (un tirage ne contient que des lettres) ;
// - entre 2 et 10 lettres (un tirage compte dix tuiles) ;
// - au moins une voyelle (a, e, i, o, u, y) : écarte les sigles comme MR, CM ou PC ;
// - pas de verbes conjugués : une entrée verbale ou auxiliaire n'est retenue qu'à l'infinitif ou au participe ;
// - pas de noms propres : un mot de la liste des noms propres est écarté, sauf s'il a aussi une lecture
//   non nominale (adjectif, verbe, adverbe...), s'il est un mot courant qui n'est ni un prénom ni un lieu,
//   ou s'il figure dans la liste des acceptions ;
// - pas de symboles ni de catégories vides ;
// - pas de mot de la liste de rejets.
//
// Limites : Lexique 3 ne marque ni les noms propres ni les sigles, et il date de 2019 (livres et sous-titres).
// Les sigles qui ont une voyelle et les noms propres absents de la liste de noms passent donc le filtre.

export const LONGUEUR_MIN = 2;
export const LONGUEUR_MAX = 10;

const CATEGORIES_VIDES = new Set(['', '=']);
const CATEGORIES_COMMUNES = new Set(['noun', 'adjective', 'verb', 'adverb']);
const VOYELLE = /[aeiouy]/;

export function normaliser(mot) {
    return mot
        .toLowerCase()
        .replace(/œ/g, 'oe')
        .replace(/æ/g, 'ae')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

// Mots courants d'après pos.json de @langle/fr : {mot: ['noun', 'adjective', ...]}
export function motsCommuns(pos) {
    return new Set(
        Object.entries(pos)
            .filter(([, categories]) => categories.some(categorie => CATEGORIES_COMMUNES.has(categorie)))
            .map(([mot]) => normaliser(mot)),
    );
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

// Un mot de la liste des noms propres n'est pas toujours un nom propre : « maison » est aussi un nom de famille.
// Il reste écarté s'il désigne un prénom ou un lieu (codes g ou p), ou s'il n'est pas un mot courant.
function estNomPropre(mot, codesNoms, communs) {
    const codes = codesNoms.get(mot);
    if (codes === undefined) return false;
    return !communs.has(mot) || /[gp]/.test(codes);
}

export function construireDictionnaire({lignes, noms, communs = new Set(), rejets = new Set(), acceptions = new Set()}) {
    // mot normalisé → codes des noms propres (plusieurs graphies peuvent donner le même mot)
    const codesNoms = new Map();
    for (const [nom, codes] of Object.entries(noms)) {
        const mot = normaliser(nom);
        codesNoms.set(mot, (codesNoms.get(mot) ?? '') + codes);
    }
    // mot normalisé → true si au moins une de ses entrées n'est pas un nom
    const lectures = new Map();

    for (const {ortho, cgram = '', infover = ''} of lignes) {
        const categories = categoriesDe(cgram);
        if (categories.length === 0 || estFormeConjuguee(categories, infover)) continue;
        const mot = normaliser(ortho ?? '');
        if (!/^[a-z]+$/.test(mot) || mot.length < LONGUEUR_MIN || mot.length > LONGUEUR_MAX) continue;
        if (!VOYELLE.test(mot) || rejets.has(mot)) continue;
        const nonNominale = categories.some(categorie => categorie !== 'NOM');
        lectures.set(mot, (lectures.get(mot) ?? false) || nonNominale);
    }

    return [...lectures]
        .filter(([mot, nonNominale]) => nonNominale || acceptions.has(mot) || !estNomPropre(mot, codesNoms, communs))
        .map(([mot]) => mot.toUpperCase())
        .sort();
}
