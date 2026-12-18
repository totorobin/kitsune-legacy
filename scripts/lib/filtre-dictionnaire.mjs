// Filtre un lexique libre (lemmes + catégories grammaticales) selon les règles du jeu
// « Le mot le plus long » de l'émission « Des chiffres et des lettres ».
//
// Entrées :
// - lemmes : { mot: ['noun', 'verb', ...] }        catégories grammaticales par lemme
// - formes : { forme: 'lemme' | ['lemme', ...] }   formes fléchies vers leurs lemmes
// - noms   : { mot: codes }                        mots connus comme noms propres
//
// Règles appliquées :
// - seules les lettres de A à Z comptent : accents retirés, œ → oe, æ → ae ;
//   trait d'union, apostrophe et espace sont écartés (un tirage ne contient que des lettres) ;
// - entre 2 et 10 lettres (un tirage compte dix tuiles) ;
// - pas de noms propres : une forme listée comme nom propre est écartée, sauf si elle existe
//   aussi comme nom commun, adjectif, verbe... ;
// - pas de verbes conjugués : un lemme purement verbal n'est retenu qu'à l'infinitif ; une forme
//   fléchie n'est retenue que si elle est un pluriel ou un féminin régulier d'un nom ou d'un adjectif,
//   ou un féminin ou pluriel féminin rattaché au même nom ou adjectif (renarde, renardes, actuelles) ;
// - pas de sigles, symboles, lettres isolées, affixes ni phrases.
//
// Limites : le lexique est issu du Wiktionnaire, pas du Petit Robert ou du Petit Larousse ;
// l'invariabilité des pluriels n'est pas connue et les participes conjugués peuvent être écartés.

export const LONGUEUR_MIN = 2;
export const LONGUEUR_MAX = 10;

const CATEGORIES_EXCLUES = new Set([
    'character', 'symbol', 'phrase', 'prefix', 'suffix', 'infix', 'particle', 'abbreviation', 'initialism',
]);

// Terminaisons acceptées après le radical d'un lemme : pluriels pour les noms et adjectifs,
// féminins réguliers (grande, petite, bonne...) pour les seuls adjectifs.
const SUFFIXES_PLURIEL = ['', 's', 'x'];
const SUFFIXES_FEMININ = ['e', 'es', 'ne', 'nes', 'te', 'tes', 'se', 'ses', 've', 'ves'];
const INFINITIF = /(?:er|ir|re|oir)$/;
const PARTICIPE = /(?:é|ée|és|ées|ant)$/;

export function normaliser(mot) {
    return mot
        .toLowerCase()
        .replace(/œ/g, 'oe')
        .replace(/æ/g, 'ae')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

function aUneCategorieJouable(categories) {
    return categories.some(categorie => !CATEGORIES_EXCLUES.has(categorie));
}

function estNomOuAdjectif(categories = []) {
    return categories.includes('noun') || categories.includes('adjective');
}

// Un lemme purement verbal n'est un mot du jeu que s'il est un infinitif ou un participe
// (passé : mangé, présent : mangeant) ; les autres entrées verbales sont des formes conjuguées.
function estLemmeAccepte(mot, categories) {
    if (!aUneCategorieJouable(categories)) return false;
    const verbeSeulement = categories.every(categorie => categorie === 'verb' || CATEGORIES_EXCLUES.has(categorie));
    return !verbeSeulement || INFINITIF.test(normaliser(mot)) || PARTICIPE.test(mot);
}

// Participe passé (mangé, mangées) ou présent (mangeant) d'un verbe en -er : mang-é, mang-eant.
function estParticipeDe(forme, lemme) {
    if (!normaliser(lemme).endsWith('er')) return false;
    const radical = normaliser(lemme).slice(0, -2);
    const formeNormalisee = normaliser(forme);
    const passe = /(?:é|ée|és|ées)$/.test(forme) && [radical + 'e', radical + 'ee', radical + 'es', radical + 'ees'].includes(formeNormalisee);
    return passe || formeNormalisee === radical + 'eant';
}

// Vrai si `forme` est un pluriel (noms, adjectifs) ou un féminin régulier (adjectifs) de `lemme`.
function estFlexionDe(forme, lemme, categories) {
    if (forme.startsWith(lemme) && lemme.length >= 3) {
        const suffixes = categories.includes('adjective') ? [...SUFFIXES_PLURIEL, ...SUFFIXES_FEMININ] : SUFFIXES_PLURIEL;
        return suffixes.includes(forme.slice(lemme.length));
    }
    // pluriels en -aux : cheval → chevaux, travail → travaux
    const racine = lemme.replace(/ail$|al$/, '');
    return racine !== lemme && forme === `${racine}aux`;
}

// Pluriels irréguliers qui ne suivent ni radical + s/x ni -aux (liste courte, à compléter au besoin).
const PLURIELS_IRREGULIERS = {ciel: 'cieux', ail: 'aulx', monsieur: 'messieurs', madame: 'mesdames'};

// Féminins singuliers (en -e) d'un nom ou d'un adjectif, d'après le lexique : renarde → renard,
// actuelle → actuel, agente → agent. Une forme dont un lemme est verbal (chante → chanter) est écartée.
// Renvoie, pour chaque féminin normalisé, les lemmes raw auxquels il est rattaché.
function indexerFemininsSinguliers(lemmes, formes, noms) {
    const index = new Map();
    for (const [forme, lemmesDeForme] of Object.entries(formes)) {
        const singulier = normaliser(forme);
        if (!singulier.endsWith('e') || noms[forme]) continue;
        const lemmesAssocies = [lemmesDeForme].flat();
        if (lemmesAssocies.some(lemme => (lemmes[lemme] ?? []).includes('verb'))) continue;
        const rattaches = lemmesAssocies.filter(lemme => estNomOuAdjectif(lemmes[lemme]));
        if (rattaches.length === 0) continue;
        if (!index.has(singulier)) index.set(singulier, new Set());
        rattaches.forEach(lemme => index.get(singulier).add(lemme));
    }
    return index;
}

// Pluriel d'un féminin : renardes = renarde + s, actuelles = actuelle + s, quand le singulier
// féminin est rattaché au même nom ou adjectif que la forme (renardes → renard).
function estPlurielFeminin(forme, lemmesAssocies, femininsSinguliers) {
    const normalisee = normaliser(forme);
    if (!normalisee.endsWith('s')) return false;
    const lemmesDuFeminin = femininsSinguliers.get(normalisee.slice(0, -1));
    return lemmesDuFeminin !== undefined && lemmesAssocies.some(lemme => lemmesDuFeminin.has(lemme));
}

export function construireDictionnaire({lemmes, formes, noms}) {
    const retenus = new Set();

    // 1. Lemmes : noms, adjectifs, adverbes, infinitifs, participes classés en adjectifs...
    for (const [mot, categories] of Object.entries(lemmes)) {
        if (estLemmeAccepte(mot, categories)) retenus.add(normaliser(mot));
    }

    // 2. Formes fléchies : pluriels et féminins réguliers de noms ou d'adjectifs, participes de verbes
    const femininsSinguliers = indexerFemininsSinguliers(lemmes, formes, noms);
    for (const [forme, lemmesDeForme] of Object.entries(formes)) {
        if (lemmes[forme]) continue; // déjà décidé à l'étape 1
        if (noms[forme]) continue; // nom propre
        const lemmesAssocies = [lemmesDeForme].flat();
        // féminin singulier (actuelle, agente) et pluriel féminin (actuelles, agentes) d'un nom ou d'un adjectif
        const accepte = femininsSinguliers.has(normaliser(forme)) || estPlurielFeminin(forme, lemmesAssocies, femininsSinguliers) || lemmesAssocies.some(lemme => {
            const categories = lemmes[lemme] ?? [];
            const pluriel = estNomOuAdjectif(categories) && estFlexionDe(normaliser(forme), normaliser(lemme), categories);
            const participe = categories.includes('verb') && estParticipeDe(forme, lemme);
            return pluriel || participe;
        });
        if (accepte) retenus.add(normaliser(forme));
    }

    // 3. Pluriels irréguliers
    for (const [singulier, pluriel] of Object.entries(PLURIELS_IRREGULIERS)) {
        if (estNomOuAdjectif(lemmes[singulier])) retenus.add(normaliser(pluriel));
    }

    return [...retenus]
        .filter(mot => /^[a-z]+$/.test(mot) && mot.length >= LONGUEUR_MIN && mot.length <= LONGUEUR_MAX)
        .map(mot => mot.toUpperCase())
        .sort();
}
