# Issues du Kanban

Projet GitHub : **Suivi du projet - CinéTunis Rank**

Colonnes : 📌 Backlog · 📝 À faire · 🔄 En cours · 👀 En revue · ✅ Terminé

Chaque Issue indique : responsable (moi), description, date limite (champ du projet) et état (colonne).
Les identifiants BF-xx renvoient aux besoins fonctionnels du [cahier des charges](cahier-des-charges.md).

| # | Titre | Phase | Semaine | Branche | Description |
| --- | --- | --- | --- | --- | --- |
| 1 | Rédiger le cahier des charges | Analyse | S1 | `feature/cahier-des-charges` | Contexte, acteurs, besoins BF-01 à BF-20, modèle de données, API, architecture |
| 2 | Réaliser les maquettes | Analyse | S1-S2 | `feature/maquettes` | Accueil, catalogue, fiche œuvre, classement, formulaire admin, connexion |
| 3 | Concevoir le modèle de données et le schéma Prisma | API | S3 | `feature/modele-donnees` | Entités Oeuvre, Personne, Avis, Utilisateur, OeuvreActeur, Watchlist + seed |
| 4 | CRUD Oeuvres + classement | API | S3 | `feature/api-oeuvres` | BF-01 à BF-07, BF-14, BF-15 |
| 5 | CRUD Personnes | API | S3 | `feature/api-personnes` | BF-12, BF-13, BF-16 |
| 6 | Avis et Watchlist | API | S4 | `feature/api-avis` | BF-08 à BF-11, BF-19 |
| 7 | Authentification JWT et rôles | API | S4 | `feature/api-auth` | BF-17, BF-18 ; bcrypt, middleware de rôle |
| 8 | Documenter tous les endpoints dans Swagger | API | S4 | `feature/swagger` | Description, paramètres, corps, codes de réponse, bearerAuth |
| 9 | Pages catalogue, détail et classement | Frontend | S5 | `feature/catalogue` | OeuvreCard, FiltreBar, pipes etoiles et duree, routes avec paramètres |
| 10 | Formulaires admin avec validateurs | Frontend | S6 | `feature/admin-oeuvres` | Formulaires réactifs, anneeValideValidator, dureeOuEpisodesValidator |
| 11 | Avis, watchlist et profil | Frontend | S6 | `feature/avis` | StarRating, AvisForm, WatchlistService avec Signals |
| 12 | Guards et interceptors | Frontend | S7 | `feature/guards-interceptors` | authGuard, adminGuard, authInterceptor, errorInterceptor |
| 13 | Tests unitaires | Qualité | S8 | `feature/tests` | OeuvreService, StarRatingComponent, pipe etoiles, validateur |
| 14 | Conteneurisation Docker | Qualité | S8 | `feature/docker` | Dockerfiles, docker-compose.yml, .dockerignore, test sur machine propre |
| 15 | README, rapport PDF, support de soutenance | Livraison | S9-S10 | `feature/livrables` | Capture Swagger, sources, rapport, slides |
