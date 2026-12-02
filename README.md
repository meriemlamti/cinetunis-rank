# CinéTunis Rank

Application web pour découvrir, noter et classer les films et séries tunisiens.

Projet individuel du module **Développement Angular** : frontend Angular, API REST documentée avec Swagger UI, déploiement avec Docker.

> Statut : application complète (API documentée, frontend Angular, tests unitaires) et lancée entièrement avec Docker Compose.

## Fonctionnalités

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
| Frontend | Angular 22 (standalone, Signals), TypeScript |
| Backend | Node.js 22+, Express 5, TypeScript, Prisma 6 |
| Validation | zod |
| Sécurité | JWT (jsonwebtoken), mots de passe hachés avec bcrypt |
| Base de données | PostgreSQL 16 |
| Documentation API | Swagger UI (swagger-jsdoc + swagger-ui-express) |
| Déploiement | Docker, Docker Compose |

## Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (avec Docker Compose)
- Git

## Lancement

```bash
git clone https://github.com/meriemlamti/cinetunis-rank.git
cd cinetunis-rank
cp .env.example .env          # Windows (cmd) : copy .env.example .env
docker compose up --build
```

Au premier lancement, trois conteneurs démarrent dans l'ordre :

| Conteneur | Image | Rôle |
| --- | --- | --- |
| `cinetunis-db` | `postgres:16-alpine` | Base de données (volume `pgdata` : les données sont conservées) |
| `cinetunis-api` | `backend/Dockerfile` (build en 2 étapes) | Applique les migrations, remplit la base si elle est vide, puis lance l'API |
| `cinetunis-frontend` | `frontend/Dockerfile` (multi-stage Node puis Nginx) | Sert l'application Angular et transmet `/api` à l'API |

L'API attend que la base soit prête (`healthcheck`), et le frontend attend que l'API réponde. Ensuite, ouvrir http://localhost:4200.

Arrêter : `docker compose down`. Repartir d'une base vide : `docker compose down -v`.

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

Comptes de test créés par le seed (valeurs de développement, définies dans `backend/.env.example`) :

| Rôle | Email | Mot de passe |
| --- | --- | --- |
| ADMIN | `admin@cinetunis.test` | `Admin123!` |
| USER | `sarrat@cinetunis.test` (et `youssefb`, `ines92`, `amine`, `mehdik`, `nourh` `@cinetunis.test`) | `User123!` |

## API REST

Toutes les routes sont documentées dans Swagger UI : http://localhost:5000/api-docs (JSON brut : `/api-docs.json`).

**Routes protégées (🔒)** : se connecter avec `POST /api/auth/login`, puis envoyer le token reçu dans l'en-tête `Authorization: Bearer <token>`. Dans Swagger, coller le token dans **Authorize**.

| Méthode | Route | Description | Accès |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Créer un compte | Public |
| POST | `/api/auth/login` | Se connecter, renvoie un JWT | Public |
| GET | `/api/auth/me` | Mon profil et mes avis | 🔒 USER |
| GET | `/api/oeuvres` | Catalogue : filtres `type`, `genre`, `annee`, `anneeMin`, `anneeMax`, recherche `q`, tri, pagination | Public |
| GET | `/api/oeuvres/classement` | Classement par note moyenne (au moins 3 avis) | Public |
| GET | `/api/oeuvres/{id}` | Fiche d'une œuvre (réalisateur, acteurs, répartition des notes) | Public |
| POST | `/api/oeuvres` | Créer une œuvre | 🔒 ADMIN |
| PUT | `/api/oeuvres/{id}` | Modifier une œuvre | 🔒 ADMIN |
| DELETE | `/api/oeuvres/{id}` | Supprimer une œuvre | 🔒 ADMIN |
| GET | `/api/oeuvres/{id}/avis` | Avis d'une œuvre | Public |
| POST | `/api/oeuvres/{id}/avis` | Publier un avis (un seul par œuvre) | 🔒 USER |
| GET | `/api/avis/{id}` | Détail d'un avis | Public |
| PUT | `/api/avis/{id}` | Modifier mon avis | 🔒 auteur |
| DELETE | `/api/avis/{id}` | Supprimer un avis | 🔒 auteur ou ADMIN |
| GET | `/api/personnes` | Réalisateurs et acteurs : filtre `role`, recherche `q` | Public |
| GET | `/api/personnes/{id}` | Fiche avec filmographie | Public |
| POST | `/api/personnes` | Créer une personne | 🔒 ADMIN |
| PUT | `/api/personnes/{id}` | Modifier une personne | 🔒 ADMIN |
| DELETE | `/api/personnes/{id}` | Supprimer une personne (refusé si elle a réalisé des œuvres) | 🔒 ADMIN |
| GET | `/api/watchlist` | Ma watchlist | 🔒 USER |
| POST | `/api/watchlist/{oeuvreId}` | Ajouter une œuvre à ma watchlist | 🔒 USER |
| DELETE | `/api/watchlist/{oeuvreId}` | Retirer une œuvre de ma watchlist | 🔒 USER |
| GET | `/api/health` | État de l'API et de la base | Public |

Toutes les erreurs ont le même format :

```json
{ "status": 400, "message": "Les données envoyées sont invalides.", "errors": [{ "champ": "annee", "message": "..." }] }
```

Codes utilisés : 200, 201 (création, avec l'en-tête `Location`), 204 (suppression), 400 (données invalides), 401 (non connecté), 403 (pas le droit), 404 (introuvable), 409 (conflit : doublon, suppression impossible).

## Développement du frontend (en local)

Avec l'API lancée (section précédente), dans un deuxième terminal :

```bash
cd frontend
npm install
npm start                             # application sur http://localhost:4200
```

## Tests unitaires (frontend)

```bash
cd frontend
npm test -- --watch=false
```

48 tests (Vitest) :

| Fichier | Ce qui est testé |
| --- | --- |
| `core/services/oeuvre.service.spec.ts` | Service : requêtes HTTP du CRUD (méthode, URL, paramètres, corps) avec `HttpTestingController` |
| `core/services/auth.service.spec.ts` | Service : connexion, déconnexion, Signals et token dans le localStorage |
| `core/interceptors/auth.interceptor.spec.ts` | Intercepteur : header `Authorization` ajouté seulement vers l'API |
| `core/guards/auth.guards.spec.ts` | Guards : redirections selon la connexion et le rôle |
| `shared/components/notation-etoiles/notation-etoiles.spec.ts` | Composant : étoiles cliquables dans un formulaire réactif |
| `shared/components/carte-oeuvre/carte-oeuvre.spec.ts` | Composant : affichage selon les inputs |
| `shared/pipes/pipes.spec.ts` | Pipes `etoiles`, `duree`, `libelle` |
| `shared/validators/validateurs.spec.ts` | Validateurs personnalisés |

## URL d'accès

| Service | URL |
| --- | --- |
| Application | http://localhost:4200 |
| API | http://localhost:5000/api |
| Swagger UI | http://localhost:5000/api-docs |

## Capture de Swagger UI

![Swagger UI de l'API CinéTunis Rank](docs/swagger.png)

## Structure du dépôt

```
cinetunis-rank/
├── README.md
├── docker-compose.yml   base + API + frontend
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

- Documentation officielle utilisée pour l'API : [Express](https://expressjs.com), [Prisma](https://www.prisma.io/docs), [zod](https://zod.dev), [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken), [bcryptjs](https://github.com/dcodeIO/bcrypt.js), [swagger-jsdoc](https://github.com/Surnet/swagger-jsdoc) et [OpenAPI 3](https://swagger.io/specification/).

_À compléter au fil du projet (bibliothèques, tutoriels)._
