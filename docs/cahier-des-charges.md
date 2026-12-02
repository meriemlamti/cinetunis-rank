# Cahier des charges – CinéTunis Rank

Version du 29 novembre 2026

## 1. Présentation du projet

CinéTunis Rank est une application web Angular qui permet de découvrir, noter et classer les films et séries tunisiens, connectée à une API REST documentée avec Swagger UI et déployée avec Docker.

### 1.1 Contexte

Le cinéma et les séries tunisiens (films d'auteur, séries du Ramadan, documentaires) sont dispersés entre plusieurs plateformes et réseaux sociaux. Il n'existe pas d'espace unique où le public peut retrouver ces œuvres, lire des avis et voir un classement fiable basé sur les notes des spectateurs.

### 1.2 Objectifs

- Centraliser un catalogue de films et séries tunisiens avec leurs fiches détaillées.
- Permettre aux utilisateurs inscrits de noter (1 à 5) et commenter les œuvres.
- Calculer et afficher un classement dynamique (Top 10, par type, par genre, par année).
- Valoriser les réalisateurs et acteurs tunisiens via des fiches dédiées.
- Mettre en œuvre tous les principes Angular exigés par le module Développement Angular.

### 1.3 Périmètre

| Inclus | Exclu |
| --- | --- |
| Catalogue, fiches œuvres et personnes | Streaming ou lecture des vidéos |
| Notes, avis, classement | Paiement, abonnement |
| Watchlist personnelle | Application mobile native |
| Espace administrateur (CRUD) | Import automatique depuis des sites externes |
| Authentification JWT avec rôles | Multilingue (le français seul est prévu) |

### 1.4 Cadre

Projet individuel du module Développement Angular, hébergé dans le dépôt public GitHub `cinetunis-rank`, dont le nom est communiqué à l'enseignant.

## 2. Acteurs et rôles

Trois profils utilisent l'application ; chaque profil hérite des droits du précédent.

| Acteur | Description | Droits principaux |
| --- | --- | --- |
| Visiteur | Personne non connectée | Consulter le catalogue, les fiches, les avis et le classement ; s'inscrire ; se connecter |
| Utilisateur (USER) | Membre inscrit et connecté | Noter et commenter une œuvre, modifier ou supprimer ses propres avis, gérer sa watchlist, voir son profil |
| Administrateur (ADMIN) | Gestionnaire du contenu | CRUD complet des œuvres et des personnes, modération (suppression) de tout avis |

## 3. Besoins fonctionnels

L'application est découpée en six modules ; chaque besoin porte un identifiant (BF-xx) réutilisé dans les Issues GitHub.

### 3.1 Catalogue

| ID | Besoin | Acteur | Priorité |
| --- | --- | --- | --- |
| BF-01 | Afficher la liste des œuvres sous forme de cartes (affiche, titre, année, note moyenne) | Visiteur | Haute |
| BF-02 | Filtrer par type (film / série), genre et année ; rechercher par titre | Visiteur | Haute |
| BF-03 | Paginer la liste (12 œuvres par page) | Visiteur | Moyenne |
| BF-04 | Afficher la fiche détaillée d'une œuvre : synopsis, durée ou nombre d'épisodes, réalisateur, acteurs, avis | Visiteur | Haute |

### 3.2 Classement

| ID | Besoin | Acteur | Priorité |
| --- | --- | --- | --- |
| BF-05 | Afficher le Top 10 global trié par note moyenne | Visiteur | Haute |
| BF-06 | Classement par type, par genre et par année | Visiteur | Haute |
| BF-07 | N'inclure dans le classement que les œuvres ayant au moins 3 avis | Système | Moyenne |

### 3.3 Avis et notes

| ID | Besoin | Acteur | Priorité |
| --- | --- | --- | --- |
| BF-08 | Noter une œuvre de 1 à 5 étoiles avec un commentaire (10 à 500 caractères) | Utilisateur | Haute |
| BF-09 | Un seul avis par utilisateur et par œuvre | Système | Haute |
| BF-10 | Modifier ou supprimer son propre avis | Utilisateur | Haute |
| BF-11 | Supprimer n'importe quel avis (modération) | Admin | Moyenne |

### 3.4 Personnes

| ID | Besoin | Acteur | Priorité |
| --- | --- | --- | --- |
| BF-12 | Afficher la fiche d'un réalisateur ou acteur avec sa filmographie | Visiteur | Moyenne |
| BF-13 | Créer, modifier, supprimer une personne | Admin | Haute |

### 3.5 Administration du catalogue

| ID | Besoin | Acteur | Priorité |
| --- | --- | --- | --- |
| BF-14 | Créer une œuvre via un formulaire réactif validé | Admin | Haute |
| BF-15 | Modifier et supprimer une œuvre (avec confirmation) | Admin | Haute |
| BF-16 | Associer un réalisateur et des acteurs à une œuvre | Admin | Moyenne |

### 3.6 Compte et watchlist

| ID | Besoin | Acteur | Priorité |
| --- | --- | --- | --- |
| BF-17 | S'inscrire (email, pseudo, mot de passe) et se connecter | Visiteur | Haute |
| BF-18 | Se déconnecter ; session conservée via un token JWT | Utilisateur | Haute |
| BF-19 | Ajouter ou retirer une œuvre de sa watchlist | Utilisateur | Moyenne |
| BF-20 | Consulter son profil : ses avis et sa watchlist | Utilisateur | Basse |

### 3.7 User stories principales

1. En tant que visiteur, je veux voir le Top 10 des séries tunisiennes pour choisir quoi regarder.
2. En tant que visiteur, je veux filtrer les films par genre et par année pour trouver une œuvre précise.
3. En tant qu'utilisateur, je veux noter et commenter un film pour partager mon avis.
4. En tant qu'utilisateur, je veux ajouter une série à ma watchlist pour la regarder plus tard.
5. En tant qu'administrateur, je veux ajouter une nouvelle série avec son nombre d'épisodes pour enrichir le catalogue.
6. En tant qu'administrateur, je veux supprimer un avis inapproprié pour modérer la plateforme.

## 4. Modèle de données

Quatre entités principales (dont trois avec CRUD complet) et deux tables de liaison, stockées dans PostgreSQL.

### 4.1 Oeuvre

| Champ | Type | Contraintes |
| --- | --- | --- |
| id | entier | clé primaire, auto-incrément |
| titre | texte | obligatoire, 2 à 150 caractères |
| titreOriginal | texte | facultatif, 150 caractères max (titre arabe ou dialectal) |
| type | enum FILM / SERIE | obligatoire |
| annee | entier | obligatoire, entre 1920 et l'année en cours |
| genre | enum DRAME, COMEDIE, HISTORIQUE, DOCUMENTAIRE, THRILLER, ROMANCE, AUTRE | obligatoire |
| synopsis | texte | 20 à 2000 caractères |
| dureeMinutes | entier | obligatoire si FILM |
| nbEpisodes | entier | obligatoire si SERIE |
| afficheUrl | texte (URL) | facultatif (affiche verticale des cartes) |
| imageFondUrl | texte (URL) | facultatif (grande image horizontale de la page d'accueil et de la fiche) |
| realisateurId | entier | clé étrangère vers Personne ; suppression du réalisateur refusée tant qu'il a des œuvres |
| noteMoyenne | décimal | calculée à chaque requête à partir des avis (GROUP BY), jamais stockée |

### 4.2 Personne

| Champ | Type | Contraintes |
| --- | --- | --- |
| id | entier | clé primaire |
| nom | texte | obligatoire, 80 caractères max |
| prenom | texte | obligatoire, 80 caractères max |
| role | enum REALISATEUR / ACTEUR / LES_DEUX | obligatoire |
| dateNaissance | date | facultatif, dans le passé |
| biographie | texte | facultatif, 2000 caractères max |
| photoUrl | texte (URL) | facultatif |

### 4.3 Avis

| Champ | Type | Contraintes |
| --- | --- | --- |
| id | entier | clé primaire |
| note | entier | obligatoire, 1 à 5 |
| commentaire | texte | 10 à 500 caractères |
| dateCreation | date-heure | automatique |
| utilisateurId | entier | clé étrangère |
| oeuvreId | entier | clé étrangère ; couple (utilisateurId, oeuvreId) unique |

### 4.4 Utilisateur

| Champ | Type | Contraintes |
| --- | --- | --- |
| id | entier | clé primaire |
| email | texte | obligatoire, unique, format email |
| pseudo | texte | obligatoire, unique, 3 à 30 caractères (lettres, chiffres, `.` `_` `-`) |
| motDePasse | texte | 8 caractères min. avec une lettre et un chiffre ; hashé avec bcrypt, jamais renvoyé par l'API |
| role | enum USER / ADMIN | USER par défaut |

### 4.5 Relations

- Une Personne (réalisateur) réalise plusieurs Oeuvres ; une Oeuvre a un seul réalisateur (1-N).
- Une Oeuvre a plusieurs acteurs et un acteur joue dans plusieurs Oeuvres (N-N, table `OeuvreActeur` avec le champ `personnage`).
- Un Utilisateur écrit plusieurs Avis ; une Oeuvre reçoit plusieurs Avis (1-N des deux côtés).
- Un Utilisateur a une watchlist de plusieurs Oeuvres (N-N, table `Watchlist` avec `dateAjout`).

## 5. Spécification de l'API REST

L'API Node.js / Express expose 22 endpoints sous le préfixe `/api`, tous documentés dans Swagger UI à l'adresse `http://localhost:5000/api-docs`.

### 5.1 Endpoints

| Méthode | Route | Description | Accès | Codes |
| --- | --- | --- | --- | --- |
| POST | /api/auth/register | Créer un compte | Public | 201, 400, 409 |
| POST | /api/auth/login | Se connecter, renvoie un JWT | Public | 200, 400, 401 |
| GET | /api/auth/me | Profil de l'utilisateur connecté | USER | 200, 401 |
| GET | /api/oeuvres | Lister (filtres type, genre, annee, q ; pagination page, limit) | Public | 200 |
| GET | /api/oeuvres/classement | Classement par note moyenne (filtres type, genre, annee, limit) | Public | 200 |
| GET | /api/oeuvres/{id} | Détail d'une œuvre avec réalisateur et acteurs | Public | 200, 404 |
| POST | /api/oeuvres | Créer une œuvre | ADMIN | 201, 400, 401, 403 |
| PUT | /api/oeuvres/{id} | Modifier une œuvre | ADMIN | 200, 400, 401, 403, 404 |
| DELETE | /api/oeuvres/{id} | Supprimer une œuvre | ADMIN | 204, 401, 403, 404 |
| GET | /api/personnes | Lister (filtre role, recherche q) | Public | 200 |
| GET | /api/personnes/{id} | Détail avec filmographie | Public | 200, 404 |
| POST | /api/personnes | Créer une personne | ADMIN | 201, 400, 401, 403 |
| PUT | /api/personnes/{id} | Modifier une personne | ADMIN | 200, 400, 401, 403, 404 |
| DELETE | /api/personnes/{id} | Supprimer une personne | ADMIN | 204, 401, 403, 404, 409 |
| GET | /api/oeuvres/{id}/avis | Avis d'une œuvre | Public | 200, 404 |
| GET | /api/avis/{id} | Détail d'un avis | Public | 200, 404 |
| POST | /api/oeuvres/{id}/avis | Publier un avis | USER | 201, 400, 401, 404, 409 |
| PUT | /api/avis/{id} | Modifier son avis | USER (auteur) | 200, 400, 401, 403, 404 |
| DELETE | /api/avis/{id} | Supprimer un avis | USER (auteur) ou ADMIN | 204, 401, 403, 404 |
| GET | /api/watchlist | Ma watchlist | USER | 200, 401 |
| POST | /api/watchlist/{oeuvreId} | Ajouter à ma watchlist | USER | 201, 401, 404, 409 |
| DELETE | /api/watchlist/{oeuvreId} | Retirer de ma watchlist | USER | 204, 401, 404 |

### 5.2 Conventions

- Format JSON, dates en ISO 8601.
- Erreurs au format `{ "status": 400, "message": "...", "errors": [{ "champ": "annee", "message": "..." }] }`.
- Authentification par en-tête `Authorization: Bearer <token>`, token JWT valable 24 h.
- Codes : 409 pour un doublon (email déjà utilisé, deuxième avis, personne encore liée à des œuvres).
- Validation côté serveur avec les mêmes règles que le front (bibliothèque `zod` ou `express-validator`).

### 5.3 Documentation Swagger

- Générée avec `swagger-jsdoc` et servie par `swagger-ui-express` sur `/api-docs`.
- Chaque endpoint documente : résumé, description, paramètres de chemin et de requête, corps de requête avec exemple, toutes les réponses avec leur schéma.
- Schémas réutilisables dans `components/schemas` : Oeuvre, OeuvreInput, Personne, PersonneInput, Avis, AvisInput, Utilisateur, Erreur.
- Schéma de sécurité `bearerAuth` avec le bouton Authorize pour tester les routes protégées.
- Une capture de Swagger UI est ajoutée dans le README.md.

## 6. Architecture du frontend Angular

Le frontend utilise Angular 19 avec des composants standalone, le nouveau control flow (`@if`, `@for`) et les Signals pour l'état.

### 6.1 Routes

| Route | Composant page | Protection |
| --- | --- | --- |
| / | AccueilPage (Top 10 + dernières sorties) | — |
| /oeuvres | CataloguePage | — |
| /oeuvres/:id | OeuvreDetailPage | — |
| /classement/:type | ClassementPage (type = films, series ou tous) | — |
| /personnes/:id | PersonneDetailPage | — |
| /connexion, /inscription | LoginPage, RegisterPage | — |
| /profil | ProfilPage (mes avis, ma watchlist) | authGuard |
| /admin/oeuvres, /admin/oeuvres/nouveau, /admin/oeuvres/:id/modifier | AdminOeuvres, OeuvreFormPage | authGuard + adminGuard |
| /admin/personnes, /admin/personnes/nouveau, /admin/personnes/:id/modifier | AdminPersonnes, PersonneFormPage | authGuard + adminGuard |
| ** | NotFoundPage | — |

Les routes admin sont chargées en lazy loading (`loadChildren`).

### 6.2 Composants réutilisables

| Composant | @Input | @Output |
| --- | --- | --- |
| OeuvreCardComponent | oeuvre, rang (facultatif) | ajouterWatchlist, ouvrir |
| StarRatingComponent | note, lectureSeule | noteChange |
| FiltreBarComponent | genres, filtresInitiaux | filtresChange |
| AvisItemComponent | avis, peutModifier | modifier, supprimer |
| AvisFormComponent | avisExistant | soumettre, annuler |
| PaginationComponent | page, total, parPage | pageChange |
| ConfirmDialogComponent | message | confirmer, annuler |

### 6.3 Services

| Service | Rôle |
| --- | --- |
| OeuvreService | CRUD des œuvres, classement ; Signals `oeuvres`, `chargement`, `filtres` |
| PersonneService | CRUD des personnes |
| AvisService | CRUD des avis d'une œuvre |
| WatchlistService | Signal `watchlist`, `computed` `nbWatchlist`, ajout et retrait |
| AuthService | Connexion, inscription, stockage du token ; Signals `utilisateur`, `computed` `estConnecte` et `estAdmin` |
| NotificationService | Messages toast de succès et d'erreur |

### 6.4 Pipes personnalisés

- `etoiles` : transforme 4.5 en ★★★★½.
- `duree` : transforme 105 minutes en « 1h45 ».
- `typeOeuvre` : transforme FILM en « Film » et SERIE en « Série ».

### 6.5 Directive personnalisée (facultatif)

- `appNoteCouleur` : colore la note moyenne (vert ≥ 4, orange ≥ 2,5, rouge en dessous).

### 6.6 Formulaires réactifs et validateurs

| Formulaire | Validateurs |
| --- | --- |
| OeuvreForm | `required`, `minLength`, `maxLength` ; **anneeValideValidator** (entre 1920 et l'année en cours) ; **dureeOuEpisodesValidator** au niveau du groupe (durée obligatoire si FILM, nombre d'épisodes obligatoire si SERIE) |
| PersonneForm | `required` ; **dateDansLePasseValidator** |
| AvisForm | note entre 1 et 5 ; commentaire 10 à 500 caractères |
| RegisterForm | `email` ; **motDePasseFortValidator** (8 caractères, une majuscule, un chiffre) ; **motsDePasseIdentiquesValidator** |

Les messages d'erreur s'affichent sous chaque champ dès qu'il est touché.

### 6.7 Gestion d'état

- L'état partagé vit dans les services sous forme de `signal()`.
- Les valeurs dérivées utilisent `computed()` (note moyenne affichée, nombre d'éléments dans la watchlist, rôle admin).
- Les composants lisent les signals directement dans le template ; aucune librairie externe (NgRx) n'est nécessaire.

### 6.8 Guards et interceptors (bonus)

- `authGuard` : redirige vers /connexion si l'utilisateur n'est pas connecté.
- `adminGuard` : redirige vers l'accueil si le rôle n'est pas ADMIN.
- `authInterceptor` : ajoute l'en-tête `Authorization: Bearer <token>` à chaque requête vers l'API.
- `errorInterceptor` : 401 → déconnexion et redirection ; 403, 404, 500 → message toast via NotificationService.

### 6.9 Arborescence

```
frontend/src/app/
├── core/        (services, guards, interceptors, modèles)
├── shared/      (composants réutilisables, pipes, directives, validateurs)
├── features/
│   ├── accueil/
│   ├── catalogue/
│   ├── classement/
│   ├── personnes/
│   ├── auth/
│   ├── profil/
│   └── admin/
├── app.routes.ts
└── app.config.ts
```

## 7. Besoins non fonctionnels

| Catégorie | Exigence |
| --- | --- |
| Sécurité | Mots de passe hashés avec bcrypt ; JWT signé avec un secret lu dans `.env` ; contrôle du rôle côté API (le guard Angular ne suffit pas) ; CORS limité à l'origine du frontend ; aucun secret dans le dépôt |
| Validation | Les mêmes règles côté front (formulaires réactifs) et côté API |
| Performance | Pagination des listes ; note moyenne calculée par requête SQL agrégée ; lazy loading de l'espace admin |
| Ergonomie | Interface responsive (mobile, tablette, ordinateur) ; indicateur de chargement ; messages d'erreur clairs en français ; confirmation avant suppression |
| Accessibilité | Attributs `alt` sur les affiches ; labels sur tous les champs ; navigation au clavier |
| Maintenabilité | TypeScript strict des deux côtés ; ESLint et Prettier ; architecture core / shared / features |
| Tests | Tests unitaires Jasmine/Karma (ou Jest) : au minimum `OeuvreService` (avec `HttpTestingController`), `StarRatingComponent`, le pipe `etoiles` et le validateur `dureeOuEpisodesValidator` |
| Portabilité | Lancement complet avec `docker compose up --build`, sans autre installation que Docker |
| Droits sur les contenus | Les affiches ne sont pas stockées dans le dépôt : seule une URL est enregistrée, avec une image par défaut ; les sources externes sont citées dans le README |

## 8. Architecture technique et déploiement Docker

L'application tourne dans trois conteneurs orchestrés par `docker-compose.yml` et démarre avec la seule commande `docker compose up --build`.

```
                 ┌──────────────── docker compose up --build ────────────────┐
┌────────────┐   │  ┌────────────┐  REST  ┌──────────────┐  SQL  ┌──────────┐ │
│ Navigateur │──────▶│  frontend  │───────▶│     api      │──────▶│    db    │ │
└────────────┘   │  │ Angular +  │        │ Node/Express │       │ Postgres │ │
                 │  │ Nginx 4200 │        │ Swagger 5000 │       │  pgdata  │ │
                 │  └────────────┘        └──────────────┘       └──────────┘ │
                 └────────────────────────────────────────────────────────────┘
```

Nginx sert l'application Angular compilée et redirige les appels `/api` vers le conteneur api ; seule l'api accède à la base de données.

### 8.1 Technologies

| Couche | Technologie |
| --- | --- |
| Frontend | Angular 19, TypeScript, SCSS (ou Angular Material) |
| Backend | Node.js 22, Express, TypeScript, Prisma ORM |
| Base de données | PostgreSQL 16 |
| Documentation API | swagger-jsdoc + swagger-ui-express |
| Authentification | JWT (jsonwebtoken), bcrypt |
| Tests | Jasmine / Karma (front), Jest + Supertest (API, facultatif) |
| Conteneurs | Docker, Docker Compose |

### 8.2 Fichiers Docker

- `frontend/Dockerfile` : build multi-étapes ; étape 1 `node:22-alpine` lance `npm ci` puis `ng build` ; étape 2 `nginx:alpine` copie le dossier `dist` et un `nginx.conf` (fallback vers `index.html` pour le routage Angular, proxy `/api`).
- `backend/Dockerfile` : `node:22-alpine`, installation des dépendances, compilation TypeScript, puis au démarrage `prisma migrate deploy`, le seed et le serveur.
- `docker-compose.yml` : services `frontend` (4200:80), `api` (5000:5000, dépend de `db` avec `healthcheck`), `db` (volume `pgdata`).
- `.dockerignore` dans chaque dossier : `node_modules`, `dist`, `.env`, `.git`.
- `.env.example` à la racine : `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN` ; le vrai `.env` est dans `.gitignore`.

### 8.3 URL d'accès

| Service | URL |
| --- | --- |
| Application | http://localhost:4200 |
| API | http://localhost:5000/api |
| Swagger UI | http://localhost:5000/api-docs |

### 8.4 Structure du dépôt

```
cinetunis-rank/
├── README.md
├── docker-compose.yml
├── .env.example
├── frontend/      (Angular + Dockerfile + nginx.conf)
├── backend/       (API + Dockerfile + prisma/)
├── docs/          (cahier des charges, maquettes, captures Swagger)
├── rapport/       (rapport PDF)
└── presentation/  (support de soutenance)
```

## 9. Organisation, planning et livrables

Le projet suit cinq phases sur dix semaines indicatives ; la livraison ne commence que lorsque le projet démarre avec Docker sur une machine propre.

| Phase | Semaines | Contenu |
| --- | --- | --- |
| Analyse | S1 – S2 | Cahier des charges, maquettes, Kanban + Issues |
| API | S3 – S4 | Prisma + seed, CRUD + JWT, Swagger |
| Frontend | S5 – S7 | Composants, pipes, formulaires, Signals, guards |
| Qualité | S8 | Tests unitaires, Dockerfiles, docker compose (gate : `docker compose up` OK) |
| Livraison | S9 – S10 | README + capture, rapport PDF, soutenance |

Les semaines sont à caler sur la date de remise fixée par l'enseignant ; l'important est d'avoir des commits réguliers dans chaque phase.

### 9.1 Git et GitHub

- Dépôt `cinetunis-rank` public sur le compte GitHub personnel, nom communiqué à l'enseignant.
- Branche `main` protégée : toute modification passe par une Pull Request.
- Une branche par fonctionnalité : `feature/cahier-des-charges`, `feature/api-oeuvres`, `feature/api-auth`, `feature/swagger`, `feature/catalogue`, `feature/classement`, `feature/avis`, `feature/admin-oeuvres`, `feature/guards-interceptors`, `feature/tests`, `feature/docker`.
- Messages de commit clairs, par exemple `feat(api): CRUD des oeuvres`, `fix(front): validation de l'annee`, `docs: capture Swagger dans le README`.
- Chaque Pull Request référence son Issue (`Closes #12`).

### 9.2 Kanban GitHub Projects

Projet nommé « Suivi du projet - CinéTunis Rank » avec les colonnes Backlog, À faire, En cours, En revue, Terminé. Chaque tâche est une Issue avec responsable, description, date limite et état. La liste détaillée est dans [issues-kanban.md](issues-kanban.md).

### 9.3 Livrables

| Livrable | Emplacement |
| --- | --- |
| Code source frontend et API | `/frontend`, `/backend` |
| Docker : Dockerfiles, docker-compose.yml, .dockerignore, .env.example | Racine et sous-dossiers |
| README.md (prérequis, lancement, URL, capture Swagger, sources) | Racine |
| Cahier des charges et maquettes | `/docs` |
| Rapport PDF | `/rapport` |
| Support de présentation | `/presentation` |
| Démonstration lors de la soutenance individuelle | — |

## 10. Correspondance avec les exigences et critères d'acceptation

Chaque exigence de l'énoncé est couverte par au moins une fonctionnalité vérifiable pendant la démonstration.

| Exigence du cours | Réalisation dans CinéTunis Rank | Vérification |
| --- | --- | --- |
| Composants @Input / @Output | OeuvreCard, StarRating, FiltreBar, AvisItem | La note choisie dans StarRating remonte au formulaire d'avis |
| Directives structurelles | `@for` sur les listes, `@if` sur l'état vide et les boutons admin | Liste vide affiche « Aucune œuvre trouvée » |
| Pipe personnalisé | `etoiles`, `duree`, `typeOeuvre` | 105 s'affiche « 1h45 » |
| Services et injection | OeuvreService, PersonneService, AvisService, AuthService, WatchlistService | Aucun appel HTTP dans les composants |
| Routage avec paramètres | /oeuvres/:id, /personnes/:id, /classement/:type | Ouvrir une fiche via son URL directe |
| Formulaires réactifs + validateur personnalisé | OeuvreForm avec anneeValideValidator et dureeOuEpisodesValidator | Une série sans nombre d'épisodes bloque l'envoi |
| HttpClient CRUD complet | Œuvres, Personnes, Avis | Créer, lire, modifier, supprimer chacun en démo |
| Gestion d'état avec Signals | Signals et `computed` dans les services | Le compteur de watchlist se met à jour sans rechargement |
| Tests unitaires | Un service et un composant au minimum | `ng test` passe sans échec |
| Bonus : Guards | authGuard, adminGuard | /admin inaccessible sans rôle ADMIN |
| Bonus : Interceptors | authInterceptor, errorInterceptor | Token présent dans l'onglet Réseau ; toast sur erreur 404 |
| API documentée Swagger | 22 endpoints sur /api-docs | Chaque route testable via Authorize |
| Minimum 2 entités CRUD | Oeuvre, Personne, Avis | Visibles dans Swagger |
| Docker | 3 conteneurs, une seule commande | `docker compose up --build` sur une machine vierge |
| GitHub | Kanban, Issues, branches feature, Pull Requests | Historique de commits régulier |

### Critères d'acceptation globaux

- [ ] `docker compose up --build` démarre l'application sans erreur sur une machine qui n'a que Docker.
- [ ] L'application est accessible sur http://localhost:4200 et Swagger sur http://localhost:5000/api-docs.
- [ ] Le jeu de données initial contient au moins 20 œuvres, 10 personnes, 2 comptes (un USER, un ADMIN) et des avis.
- [ ] Toutes les fonctionnalités de priorité Haute (section 3) fonctionnent.
- [ ] Les tests unitaires passent.
- [ ] Le README contient les prérequis, la commande de lancement, les URL, la capture Swagger et les sources.
