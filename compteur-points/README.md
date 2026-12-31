# Compteur de points

Une application Vue pour ajouter des personnes, ajuster leurs points et remettre les scores à zéro. Les données restent sur l'appareil grâce au stockage local du navigateur.

## Démarrage

Avec Node.js 20.19+ ou 22.12+ :

```bash
npm install
npm run dev
```

Ouvrir l'adresse indiquée par Vite. Pour vérifier ou construire l'application :

```bash
npm test
npm run build
```

Ce dossier est autonome et peut être placé dans son propre dépôt Git.

## Publication

Le workflow GitHub Actions publie automatiquement l'application sur GitHub Pages lors d'un envoi sur `main`. Dans les paramètres du dépôt, sous **Pages**, la source de publication doit être **GitHub Actions**.