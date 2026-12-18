// Génère src/data/mots-fr.txt à partir de Lexique 3 (CC BY-SA 4.0, http://www.lexique.org), filtré selon les
// règles du jeu « Le mot le plus long ». Les noms propres et les mots courants viennent de @langle/fr
// (Wiktionnaire, CC BY-SA 4.0) ; les sigles écartés à la main sont dans scripts/lib/rejets-dictionnaire.mjs.
// Usage : pnpm build:dictionnaire [chemin/vers/Lexique383.tsv]
// Par défaut, le fichier attendu est dictionnaire-source/Lexique383.tsv (dossier ignoré par git).
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {construireDictionnaire, motsCommuns} from './lib/filtre-dictionnaire.mjs';
import {ACCEPTIONS, REJETS} from './lib/rejets-dictionnaire.mjs';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lexique = path.resolve(process.argv[2] ?? path.join(racine, 'dictionnaire-source', 'Lexique383.tsv'));
const sortie = path.join(racine, 'src', 'data', 'mots-fr.txt');
const dossierLangle = path.join(racine, 'node_modules', '@langle', 'fr');

if (!fs.existsSync(lexique)) {
    console.error(`Lexique 3 introuvable : ${lexique}\nTéléchargez Lexique383.zip sur http://www.lexique.org et extrayez Lexique383.tsv.`);
    process.exit(1);
}

const [entete, ...lignes] = fs.readFileSync(lexique, 'utf8').split('\n');
const colonnes = entete.split('\t');
const iOrtho = colonnes.indexOf('ortho');
const iCgram = colonnes.indexOf('cgram');
const iInfover = colonnes.indexOf('infover');
if ([iOrtho, iCgram, iInfover].includes(-1)) {
    console.error(`Colonnes ortho, cgram ou infover absentes de ${lexique}`);
    process.exit(1);
}

const entrees = lignes.filter(Boolean).map(ligne => {
    const champs = ligne.split('\t');
    return {ortho: champs[iOrtho], cgram: champs[iCgram], infover: champs[iInfover]};
});

const lireJson = nom => JSON.parse(fs.readFileSync(path.join(dossierLangle, nom), 'utf8'));

const mots = construireDictionnaire({
    lignes: entrees,
    noms: lireJson('names.json'),
    communs: motsCommuns(lireJson('pos.json')),
    rejets: REJETS,
    acceptions: ACCEPTIONS,
});

fs.mkdirSync(path.dirname(sortie), {recursive: true});
fs.writeFileSync(sortie, mots.join('\n') + '\n', 'utf8');
console.log(`${mots.length} mots écrits dans ${path.relative(racine, sortie)} (à partir de ${entrees.length} entrées de Lexique 3)`);
