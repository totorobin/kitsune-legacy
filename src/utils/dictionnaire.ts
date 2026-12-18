import motsBruts from '../data/mots-fr.txt?raw';

// Mots acceptés par le jeu « Le mot le plus long » : majuscules, sans accent, de 2 à 10 lettres.
// Liste générée par `pnpm build:dictionnaire` à partir de Lexique 3 (CC BY-SA 4.0), noms propres de @langle/fr (CC BY-SA 4.0),
// filtrée selon les règles de l'émission (voir scripts/lib/filtre-dictionnaire.mjs).
export const DICTIONNAIRE: readonly string[] = motsBruts.split('\n').filter(mot => mot.length > 0);

export const DICTIONNAIRE_MOTS: ReadonlySet<string> = new Set(DICTIONNAIRE);
