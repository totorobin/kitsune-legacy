// Génère src/data/mots-fr.txt à partir du lexique libre @langle/fr (Wiktionnaire via kaikki.org, CC BY-SA 4.0),
// filtré selon les règles du jeu « Le mot le plus long ». Usage : pnpm build:dictionnaire
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {construireDictionnaire} from './lib/filtre-dictionnaire.mjs';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(racine, 'node_modules', '@langle', 'fr');
const sortie = path.join(racine, 'src', 'data', 'mots-fr.txt');

const lire = (fichier) => JSON.parse(fs.readFileSync(path.join(source, fichier), 'utf8'));

const formes = {
    ...lire('lemmas/dict-1.json'),
    ...lire('lemmas/dict-2.json'),
    ...lire('lemmas/dict-3.json'),
};

const mots = construireDictionnaire({
    lemmes: lire('pos.json'),
    formes,
    noms: lire('names.json'),
});

fs.mkdirSync(path.dirname(sortie), {recursive: true});
fs.writeFileSync(sortie, mots.join('\n') + '\n', 'utf8');
console.log(`${mots.length} mots écrits dans ${path.relative(racine, sortie)}`);
