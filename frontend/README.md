# CinéTunis Rank – Frontend Angular

Application Angular 22 (composants standalone, Signals, zoneless).

## Lancer en développement

L'API doit tourner sur http://localhost:5000 (voir le README à la racine).

```bash
npm install
npm start          # http://localhost:4200
```

`proxy.conf.json` redirige les appels `/api/...` vers l'API : pas de problème de CORS.

## Autres commandes

```bash
npm test           # tests unitaires (Vitest)
npm run build      # version de production dans dist/
```

## Organisation du code (`src/app`)

| Dossier | Contenu |
| --- | --- |
| `core/models` | Types TypeScript des réponses de l'API |
| `core/services` | Services HTTP (`OeuvreService`, `PersonneService`) |
| `shared/components` | Composants réutilisables : carte d'œuvre, rangée, barre de filtres |
| `shared/pipes` | Pipes personnalisés : `duree`, `etoiles`, `libelle` |
| `layout` | Barre de navigation et pied de page |
| `pages` | Une page par route : accueil, catalogue, classement, fiche œuvre, fiche personne |
