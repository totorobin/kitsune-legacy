# Kitsune - Legacy

Cette application a pour but de reproduire le jeu kitsune créé en Qt4 dans une version typescript
Je n'arrivai pas à installer l'application sur l'ordinateur de mon père (ubuntu). J'ai donc décidé d'en recréer une pour qu'il puisse continuer à jouer


## Règles du jeu

### Le mot le plus long

Sélectionnez « Les lettres », puis choisissez le mode de tirage des dix lettres :

- **Aléatoire** : choisissez le nombre de voyelles, les lettres sont tirées au hasard ;
- **Semi-aléatoire** : à chaque tirage, choisissez « Tirer une voyelle » ou « Tirer une consonne » ;
- **Manuel** : cliquez une lettre de l'alphabet (voyelles et consonnes sont séparées) pour l'ajouter au tirage, autant de fois qu'elle figure dans le sac ; le compteur indique combien vous en avez pris. Cliquez une lettre du tirage pour la retirer. Une fois dix lettres choisies, l'alphabet est désactivé ; « Recommencer le tirage » efface la sélection.

Les lettres sont tirées dans un sac (32 voyelles, 59 consonnes) : une tuile tirée n'est plus disponible. Vous disposez de 30 secondes pour former le mot le plus long possible ; les accents sont ignorés. Pendant la manche, chaque lettre disponible est une tuile cliquable : un clic ajoute la lettre au mot (elle est barrée), un second clic la retire du mot. Au clavier, taper une lettre l'ajoute (son prochain exemplaire libre), Retour arrière retire la dernière lettre, Échap efface le mot et Entrée valide. Chaque lettre ne peut donc être utilisée qu'une fois. Le bouton « Effacer » retire toutes les lettres du mot ; sur un ordinateur, les raccourcis sont rappelés sur les boutons. L'écran reprend la présentation du jeu des chiffres (barre de temps, tuiles, zone du mot, résultat). Sur téléphone, les lettres et les boutons ont au moins 44 px de haut pour être touchés du doigt, et le mot occupe toute la largeur de l'écran. Un mot accepté rapporte un point par lettre. À la fin de la manche, les meilleurs mots du dictionnaire possibles avec le tirage sont affichés, du plus long au plus court, regroupés par longueur : au moins dix, en finissant le dernier groupe de même longueur.

Le dictionnaire est généré par `pnpm build:dictionnaire` à partir de [Lexique 3](http://www.lexique.org) (licence CC BY-SA 4.0), qui liste les formes fléchies avec leur catégorie grammaticale et leur mode verbal. Pour régénérer la liste, téléchargez `Lexique383.zip` sur lexique.org et placez `Lexique383.tsv` dans `dictionnaire-source/` (dossier ignoré par git), ou passez son chemin en argument. Les noms propres viennent de la liste de [@langle/fr](https://www.npmjs.com/package/@langle/fr) (Wiktionnaire, CC BY-SA 4.0), car Lexique 3 ne les marque pas.

Le filtre applique les règles de l'émission : pas de noms propres, pas de verbes conjugués (sauf infinitifs et participes), de 2 à 10 lettres sans trait d'union ni apostrophe, au moins une voyelle. Un nom qui est aussi un nom de famille (« maison ») reste admis ; un prénom ou un lieu est écarté, sauf les mots courants listés à la main dans `scripts/lib/rejets-dictionnaire.mjs` (« fleur », « reine »…). Les sigles et anglicismes repérés à la main sont listés dans `scripts/lib/rejets-dictionnaire.mjs`. Limites : Lexique 3 date de 2019 (livres et sous-titres), donc il ne couvre pas certains mots rares ou récents ; les noms propres ne sont repérés que par la liste de @langle/fr, et il reste quelques sigles et fautes (de l'ordre de 2 à 3 % de mots douteux dans des échantillons relus à la main). Ni Lexique 3 ni le Wiktionnaire ne sont le Petit Robert ou le Petit Larousse : les mots admis peuvent donc différer des dictionnaires officiels de l'émission. La liste générée est `src/data/mots-fr.txt` ; le filtre est dans `scripts/lib/filtre-dictionnaire.mjs`.

Changer de jeu interrompt la manche de lettres ; une partie de chiffres déjà lancée continue pendant ce temps.

### Le compte est bon

Le but de ce jeu est d'obtenir un nombre (de 101 à 999) à partir d'opérations élémentaires (Addition "+", Soustraction "−", Multiplication "×", Division "÷") sur des entiers naturels, en partant de nombres tirés au hasard (de 1 à 10, 25, 50, 75 et 100). 
Le jeu comporte vingt-quatre plaques : les nombres de 1 à 10 présents en double exemplaire et les nombres 25, 50, 75 et 100 présents en un seul exemplaire. Sont alors tirées 6 valeurs.

À défaut de trouver le compte exact, il faut tenter de s'en approcher le plus près possible.

Des calculs basiques de dénombrement nous montrent qu'il existe 13 243 tirages possibles distincts ; en particulier :

il y a 71 % de chances d'avoir au moins une tuile 25, 50, 75 ou 100 dans le tirage ;
il y a 52 % de chance de ne pas avoir 2 tuiles identiques dans le tirage.
Exemples
Nombres tirés : 3, 100, 8, 8, 10, 6.
Résultat demandé : 683.


Solution :
6 x 100 = 600
8 x 10 = 80
600 + 80 = 680
680 + 3 = 683

Nombres tirés : 3, 75, 2, 4, 1, 1.
Résultat demandé : 888.


Solution :
75 - 1 = 74
3 x 4 = 12
74 x 12 = 888

Le joueur dispose de 40 secondes pour entrer leur solution sur l'écran. 
Si le joueur trouve le compte exact, ou la meilleure approche possible si le compte est infaisable, il gagne

pour saisir la solution, le joueur dispose des 6 tuiles de numéro tirés ainsi que des boutons "+" , "-" , "x" et "÷"
il peux également saisir les chiffres et signes au clavier

## Expérience de coder sans coder...

Afin de tester la génération de code via IA, j'ai décidé de coder cette application sans écrire une seule ligne de code.
J'utilise Webstorm avec l'assistant version Claude 3.5 Sonnet

Pour l'instant a par lancer la commande `pnpm create vite`, je n'ai utilisé que le chat de l'assistant et n'ai édité aucun autres fichier de celui ci

## Tests

### Tests unitaires avec Vitest

Pour exécuter les tests unitaires avec Vitest :

```bash
pnpm test
```

Pour exécuter les tests en mode non-interactif :

```bash
pnpm test:run
```

### Tests BDD avec Cucumber

Les tests BDD (Behavior-Driven Development) utilisent Cucumber avec la syntaxe Gherkin. Ces tests sont plus lisibles et permettent de décrire le comportement attendu de l'application de manière plus naturelle.

Pour exécuter les tests Cucumber :

```bash
pnpm test:cucumber
```

Les tests Cucumber sont définis dans des fichiers `.feature` dans le répertoire `tests/cucumber/features/` et les step definitions correspondantes se trouvent dans `tests/cucumber/step_definitions/`.

### Tests d'intégration avec Cypress

Pour exécuter les tests d'intégration avec Cypress en mode interactif :

```bash
pnpm cypress:open
```

Pour exécuter les tests Cypress en mode non-interactif :

```bash
pnpm cypress:run
```
