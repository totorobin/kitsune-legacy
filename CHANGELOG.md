# Journal des modifications (Changelog)

## 2026-12-18

### Requêtes effectuées

1. **Mot le plus long présenté comme le jeu des chiffres**
   - Cartes de choix du mode, barre de temps colorée, tuiles blanches qui deviennent orange quand la lettre est utilisée, zone grise du mot et bloc « Résultat » reprennent le style des chiffres
   - Réglage manuel : lettres en tuiles avec compteur, voyelles et consonnes séparées, lettres choisies en pastilles avec « × » pour les retirer
   - Explications supprimées (paragraphes d'introduction, aide du clavier, description des modes) ; les raccourcis clavier sont rappelés sur les boutons quand l'appareil n'a pas d'écran tactile
   - Mobile : mêmes marges et même largeur que les chiffres, sans marges latérales
   - Crédit du dictionnaire (CC BY-SA 4.0) conservé dans le jeu ; les règles de filtrage restent décrites dans le README

2. **Dictionnaire : féminins et pluriels féminins manquants**
   - Le filtre n'acceptait le féminin pluriel d'un nom qu'en `-s`, `-x` (ex. « renardes » rattaché à « renard » était rejeté) ; les féminins singuliers et pluriels d'un nom ou d'un adjectif sont désormais retenus quand le lexique les rattache au même lemme, sans lien avec un verbe (« chante » reste exclu)
   - Pluriels irréguliers ajoutés à une liste courte : cieux, aulx, messieurs, mesdames
   - Liste régénérée : 54 869 mots (+1 858), aucun mot retiré

3. **Meilleurs mots à la fin de la manche**
   - Le résultat n'affichait que les mots de longueur maximale (un seul mot, parfois) ; il affiche désormais au moins dix mots réalisables, du plus long au plus court, en finissant le groupe de même longueur
   - Fonction `findBestWords` (remplace `findLongestWords`) ; tests unitaires et test de l'écran sur un tirage en mode manuel

4. **Meilleurs mots regroupés par longueur**
   - Un titre par longueur, avec le nombre de mots (« 9 lettres (7) »), puis les mots de ce groupe

5. **Dictionnaire généré à partir de Lexique 3**
   - Source : Lexique 3 (CC BY-SA 4.0) au lieu de @langle/fr ; les noms propres restent identifiés par la liste de @langle/fr, car Lexique 3 ne les marque pas
   - Les formes conjuguées sont écartées d'après leur mode verbal ; les infinitifs et les participes sont gardés, y compris lorsqu'une forme a aussi une lecture conjuguée (« abandonner »)
   - Liste régénérée : 59 809 mots (54 869 auparavant) ; 16 480 mots nouveaux (infinitifs et participes, comme « abominer ») et 11 540 mots du Wiktionnaire absents de Lexique 3 (rares ou récents, comme « autonomies »), qui ne sont plus acceptés
   - Le fichier `Lexique383.tsv` n'est pas versionné : il se place dans `dictionnaire-source/`

6. **Dictionnaire : noms communs rétablis, sigles écartés**
   - Un nom commun qui est aussi un nom de famille (« maison », « poisson », « homme ») était écarté ; il est admis, sauf s'il désigne un prénom ou un lieu, ou s'il n'est pas un mot courant du Wiktionnaire (liste de @langle/fr)
   - Un mot sans voyelle est écarté (« mr », « cm », « pc ») ; « y » compte comme voyelle (« lynx », « thym »)
   - Liste de rejets `scripts/lib/rejets-dictionnaire.mjs` : sigles, abréviations, anglicismes et noms propres repérés à la main (« mme », « adp », « upgradee »…)
   - Mots courants qui sont aussi des prénoms admis à la main (liste `ACCEPTIONS` dans `rejets-dictionnaire.mjs`) : « fleur », « reine », « idée », « victoire », « ange »…
   - Liste régénérée : 60 023 mots (59 809 auparavant) ; 289 mots ajoutés, 75 retirés
   - Limites : quelques noms de famille restent admis (« bardot », « besson ») ; une soixantaine de mots de ce type restent écartés, faute d'être listés dans `ACCEPTIONS` (prénoms seuls comme « claude » ou « alain »)

## 2026-12-17

### Requêtes effectuées

1. **Correction de l'affichage exclusif du jeu sélectionné**
   - Le jeu des chiffres restait affiché sous « Les lettres » : `v-show` était appliqué à `GameBoard`, dont la racine est un slot (fragment) que Vue ignore
   - La directive porte désormais sur un `div` racine ; le jeu masqué reste monté (une partie de chiffres lancée continue)

2. **Modes de tirage du mot le plus long**
   - Mode aléatoire (nombre de voyelles), mode semi-aléatoire (voyelle ou consonne à la suite) et mode manuel
   - Tirage dans un sac : chaque tuile tirée n'est plus disponible
   - Mode manuel : une case par tuile du sac, désactivée une fois la lettre prise ; « Recommencer le tirage » efface la sélection

3. **Nouveau dictionnaire filtré selon les règles de l'émission**
   - Remplacement de `an-array-of-french-words` par `@langle/fr` (Wiktionnaire via kaikki.org, CC BY-SA 4.0, 2026-12-14)
   - Script `pnpm build:dictionnaire` et filtre `scripts/lib/filtre-dictionnaire.mjs` : noms propres, verbes conjugués, sigles et mots composés écartés ; infinitifs et participes acceptés
   - Liste générée `src/data/mots-fr.txt` (53 011 mots) ; œ et æ normalisés

4. **Invitation à la mise à jour de la PWA**
   - `registerType` passé de `autoUpdate` à `prompt` : la nouvelle version attend l'accord de l'utilisateur
   - Composant `UpdatePrompt.vue` : bannière « Une nouvelle version de Kitsune est disponible » avec « Mettre à jour » et « Plus tard »
   - Vérification de mise à jour toutes les heures, pour une application laissée ouverte
   - Ajout de `workbox-window` (requis par le module `virtual:pwa-register/vue`)

5. **Mot construit en cliquant les lettres pendant la manche**
   - Les lettres disponibles sont des cases cliquables : un clic ajoute la lettre au mot et la barre, un second clic la retire
   - Le champ « Votre mot » est en lecture seule (il ne peut plus diverger des tuiles) ; bouton « Effacer le mot »
   - Mode manuel : décocher une lettre la rend au tirage (les cases ne sont désactivées qu'une fois dix lettres cochées)

6. **Saisie simplifiée du mode manuel**
   - Une case par lettre de l'alphabet (26 au lieu de 91 cases, une par tuile du sac) : un clic ajoute la lettre au tirage, et on peut cliquer plusieurs fois sur la même
   - Le nombre d'exemplaires est limité par le sac (un seul Z, douze E) et par dix lettres au total ; un compteur `×n` indique les lettres déjà prises
   - Pour retirer une lettre, on clique sur sa tuile dans la rangée « Lettres choisies »

7. **Clavier et affichage mobile du mot le plus long**
   - Pendant la manche, taper une lettre l'ajoute au mot (son prochain exemplaire libre, comme un clic) ; Retour arrière retire la dernière lettre, Échap efface le mot, Entrée valide
   - Les touches avec Ctrl, Alt ou Meta et la répétition automatique d'une touche sont ignorées ; à « à » ou « ç » correspondent A et C
   - Cibles tactiles d'au moins 44 px : modes de tirage, alphabet, tuiles, boutons, sélection des jeux et bannière de mise à jour
   - Alphabet en grille qui s'adapte à la largeur ; sur téléphone, marges latérales et zone « Votre mot » sur toute la largeur
   - Relevé à 375 px et 768 px sur l'écran du mot le plus long : aucun débordement horizontal, aucune cible plus petite que 44 px

## 2025-06-30

### Requêtes effectuées

1. **Réécriture des tests Vitest en utilisant Gherkin avec Cucumber**
   - Ajout de @cucumber/cucumber et ts-node aux dépendances de développement
   - Création d'un fichier de configuration cucumber.js
   - Création d'un fichier de feature solutionFinder.feature avec des scénarios Gherkin
   - Création de step definitions pour les tests de solutionFinder
   - Ajout d'un script test:cucumber dans package.json pour exécuter les tests Cucumber
   - Intégration de Vitest avec Cucumber pour les assertions de test
   - Conservation de la couverture de test existante avec une syntaxe plus lisible et maintenable

## 2025-06-29

### Requêtes effectuées

1. **Ajout de la possibilité de choisir le temps de jeu dans les réglages du mode manuel**
   - Ajout d'un slider pour sélectionner le temps de jeu entre 10 et 120 secondes
   - Mise à jour de l'interface utilisateur pour afficher le temps sélectionné
   - Modification du composant ManualGameSetup pour inclure le temps de jeu dans la configuration
   - Mise à jour du composant GameBoard pour utiliser le temps de jeu personnalisé

2. **Création de scénarios de tests avec des parties complètes jusqu'à la victoire ou la défaite**
   - Ajout d'un scénario de test pour une partie complète se terminant par une victoire
   - Ajout d'un scénario de test pour une partie se terminant par une défaite (temps écoulé)
   - Ajout d'un scénario de test pour vérifier la sélection du temps de jeu personnalisé
   - Mise à jour des step definitions pour supporter les nouveaux scénarios
   - Ajout d'une commande personnalisée pour configurer des parties avec un temps personnalisé

## 2025-06-28

### Requêtes effectuées

1. **Ajout de Cypress avec Cucumber.js pour les tests d'intégration**
   - Installation et configuration de Cypress avec Cucumber.js
   - Création de scénarios de test pour le mode manuel
   - Implémentation de step definitions pour les tests
   - Ajout de commandes personnalisées pour faciliter les tests
   - Mise en place d'une structure de tests maintenable et extensible

2. **Correction de la sélection des tuiles en mode manuel**
   - Correction d'un bug empêchant la sélection des tuiles de 1 à 10 en mode manuel
   - Amélioration de l'accès aux données de sélection dans l'interface utilisateur
   - Optimisation de la cohérence du code pour la gestion des sélections multiples
   - Correction du comportement lors de la désélection d'une tuile sélectionnée deux fois
   - Uniformisation de l'utilisation de la fonction getSelectionCount pour une meilleure cohérence et fiabilité
   - Correction de l'ordre des conditions dans la fonction toggleTile pour résoudre les problèmes de sélection multiple

3. **Correction de l'affichage de l'écran de victoire**
   - Correction d'un bug où l'écran "Gagné" ne s'affichait plus lorsque le joueur trouvait la solution exacte
   - Amélioration du mécanisme de visibilité de l'overlay de victoire pour garantir son affichage dans tous les cas
   - Ajout d'un système de surveillance des changements d'état du jeu pour une meilleure réactivité

4. **Amélioration de la sélection des tuiles en mode manuel**
   - Ajout de la possibilité de sélectionner chaque tuile de 1 à 10 jusqu'à deux fois
   - Ajout d'indicateurs visuels pour montrer combien de fois une tuile a été sélectionnée
   - Amélioration de l'interface utilisateur pour distinguer les tuiles qui peuvent être sélectionnées à nouveau

5. **Amélioration de l'interface des modes de jeu**
   - Correction pour masquer le sélecteur de mode une fois qu'une partie a commencé
   - Amélioration de l'expérience utilisateur en évitant les interruptions pendant le jeu

6. **Ajout de deux modes de jeu**
   - Implémentation d'un mode automatique (comportement original)
   - Ajout d'un mode manuel permettant de choisir les tuiles et le nombre cible
   - Création d'une interface de sélection de mode de jeu
   - Développement d'un composant pour la configuration manuelle des tuiles et du nombre cible
   - Mise à jour de la logique du jeu pour supporter les deux modes

7. **Correction des tests pour solutionFinder.ts**
   - Correction des problèmes de performance dans la fonction `findSolutions`
   - Optimisation de l'algorithme avec mise en cache, limites de profondeur et conditions d'arrêt anticipées
   - Réduction du temps d'exécution de plus de 10 secondes à moins de 3 secondes
   - Correction de la fonction `generateConciseExpression` pour gérer correctement le préfixe "Départ avec X"
   - Ajout de cas spécifiques pour gérer les expressions complexes avec parenthèses imbriquées
   - Correction du traitement des opérateurs dans les expressions mathématiques

8. **Mise à jour du CHANGELOG**
   - Ajout des modifications effectuées pour corriger les tests
   - Documentation des optimisations de performance
   - Documentation des nouveaux modes de jeu
   - Documentation de l'ajout de Cypress avec Cucumber.js pour les tests d'intégration

## 2025-06-27

### Requêtes effectuées

1. **Création des tests pour solutionFinder.ts**
   - Création du fichier `src/utils/solutionFinder.test.ts`
   - Implémentation des tests unitaires pour les fonctions `findSolutions`, `getTopSolutions` et `generateConciseExpression`

2. **Configuration de Vitest**
   - Ajout de Vitest aux dépendances de développement dans le `package.json`
   - Ajout des scripts de test dans le `package.json`
   - Création du fichier de configuration `vitest.config.ts`

3. **Amélioration des tests**
   - Ajout de tests plus représentatifs de l'usage réel du jeu
   - Implémentation de tests avec 6 tuiles et un nombre cible entre 100 et 999
   - Ajout de tests de performance
   - Vérification de la gestion des grands nombres

4. **Création du CHANGELOG**
   - Création de ce fichier pour suivre les modifications apportées au projet

5. **Ajout de tests pour generateConciseExpression**
   - Création de cas de test réels pour la fonction de génération d'expressions concises
   - Validation des expressions mathématiques complexes avec différentes priorités d'opérations
   - Test de cas spécifiques avec des grands nombres
   - Vérification que les expressions générées sont mathématiquement correctes

6. **Modification des fonctions pour supprimer 'Départ avec *'**
   - Refactorisation de `findSolutions` et `generateConciseExpression` pour ne plus utiliser le format "Départ avec X"
   - Mise à jour de tous les tests pour refléter cette modification
   - Simplification du traitement des opérations dans l'historique

7. **Correction des tests pour generateConciseExpression**
   - Correction du traitement des opérations simples
   - Amélioration de la détection du premier nombre dans les opérations
   - Ajout d'un test pour gérer les entrées invalides
   - Correction du traitement des expressions avec une seule opération
