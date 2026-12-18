// Mots écartés à la main du dictionnaire du mot le plus long : sigles, abréviations, anglicismes et noms propres
// que les règles automatiques ne repèrent pas. Mots normalisés (minuscules, sans accent, comme dans filtre-dictionnaire.mjs).
// Ajouter un mot ici puis lancer `pnpm build:dictionnaire`.
// Liste établie à partir de deux échantillons relus à la main (200 mots tirés au hasard chacun) et de la liste des mots de 2 à 3 lettres.

// Mots courants qui sont aussi des prénoms ou des lieux dans la liste de @langle/fr : admis malgré cette liste,
// parce qu'ils ont un sens de nom commun (« fleur », « reine »). Un prénom seul (« claude », « alain ») reste écarté.
export const ACCEPTIONS = new Set([
    'amandine', 'ange', 'athenee', 'aurore', 'avril', 'benjamin', 'berthe', 'bob', 'camelia', 'capucine', 'charlot',
    'charlotte', 'clemence', 'clementine', 'colin', 'corneille', 'diane', 'egide', 'fleur', 'fleurette', 'flore',
    'genie', 'guyot', 'henry', 'hercule', 'hyacinthe', 'idee', 'iris', 'jasmin', 'jean', 'jules', 'lambert', 'liesse',
    'loup', 'madeleine', 'marc', 'marguerite', 'marjolaine', 'martin', 'maxime', 'melodie', 'mirabelle', 'napoleon',
    'noel', 'odyssee', 'olivier', 'pelage', 'pierre', 'pierrot', 'raiponce', 'reine', 'robin', 'robinet', 'sabine',
    'serge', 'seve', 'veronique', 'victoire',
]);

export const REJETS = new Set([
    // Sigles et abréviations
    'adp', 'caf', 'co', 'com', 'cop', 'cre', 'dec', 'dna', 'doc', 'exo', 'fi', 'geo', 'hiv', 'ibm', 'ifs', 'mme', 'uht',
    // Insultes ethniques
    'jap', 'lez',
    // Anglicismes et mots qui ne sont pas du français
    'aid', 'bye', 'dab', 'dry', 'ewe', 'fox', 'fun', 'fy', 'gig', 'gun', 'gut', 'gy', 'hi', 'hit', 'hot', 'kid', 'lynch',
    'meat', 'new', 'off', 'oil', 'out', 'partner', 'psys', 'ptyx', 'rider', 'shale', 'tune', 'upgradee', 'wax', 'ya',
    // Noms propres et marques
    'ada', 'farsi', 'kamala', 'mary', 'poucet', 'rhovyl', 'semtex',
]);
