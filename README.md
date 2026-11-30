# CinéTunis Rank

Application web pour découvrir, noter et classer les films et séries tunisiens.

Projet individuel du module **Développement Angular** : frontend Angular, API REST documentée avec Swagger UI, déploiement avec Docker.

> Statut : semaine 1 (analyse). Le code de l'application arrive dans les phases suivantes.

## Fonctionnalités prévues

- Catalogue des films et séries tunisiens, avec filtres (type, genre, année) et recherche
- Fiches détaillées des œuvres, des réalisateurs et des acteurs
- Notes de 1 à 5 étoiles et commentaires
- Classement : Top 10, par type, par genre, par année
- Watchlist personnelle
- Espace administrateur (CRUD des œuvres et des personnes, modération des avis)
- Authentification JWT avec rôles USER et ADMIN

## Stack technique

| Couche | Technologie |
| --- | --- |
| Frontend | Angular 19, TypeScript |
| Backend | Node.js 22, Express, TypeScript, Prisma |
| Base de données | PostgreSQL 16 |
| Documentation API | Swagger UI (swagger-jsdoc + swagger-ui-express) |
| Déploiement | Docker, Docker Compose |

## Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (avec Docker Compose)
- Git

## Lancement

```bash
git clone https://github.com/<votre-compte>/cinetunis-rank.git
cd cinetunis-rank
cp .env.example .env
docker compose up --build
```

## Développement de l'API (en local)

Prérequis supplémentaire : Node.js 22 ou plus.

```bash
cp .env.example .env                  # variables de la base (racine)
cp backend/.env.example backend/.env  # variables de l'API
docker compose up -d db               # lance PostgreSQL dans Docker
cd backend
npm install
npx prisma migrate dev                # crée les tables
npm run db:seed                       # remplit la base (22 œuvres, 29 personnes, 117 avis)
npm run dev                           # API sur http://localhost:5000
```

Vérification : http://localhost:5000/api/health

Comptes de test créés par le seed : `admin@cinetunis.test` (ADMIN) et six utilisateurs `…@cinetunis.test` (USER). Les mots de passe sont dans `backend/.env.example`.

## URL d'accès

| Service | URL |
| --- | --- |
| Application | http://localhost:4200 |
| API | http://localhost:5000/api |
| Swagger UI | http://localhost:5000/api-docs |

## Capture de Swagger UI

_À ajouter quand l'API sera documentée (`docs/swagger.png`)._

## Structure du dépôt

```
cinetunis-rank/
├── README.md
├── docker-compose.yml   (à venir)
├── .env.example
├── frontend/            Angular + Dockerfile
├── backend/             API + Dockerfile
├── docs/                cahier des charges, maquettes, captures
├── rapport/             rapport PDF
└── presentation/        support de soutenance
```

## Documentation

- [Cahier des charges](docs/cahier-des-charges.md)
- [Issues du Kanban](docs/issues-kanban.md)

## Organisation Git

- Une branche par fonctionnalité (`feature/...`), intégrée par Pull Request
- Suivi dans GitHub Projects : « Suivi du projet - CinéTunis Rank »

## Sources externes

- Affiches et images des œuvres : [The Movie Database (TMDB)](https://www.themoviedb.org). Les images sont affichées par lien, elles ne sont pas stockées dans le dépôt. Ce projet n'est ni approuvé ni certifié par TMDB.

_À compléter au fil du projet (bibliothèques, tutoriels)._
