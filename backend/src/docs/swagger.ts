import path from "node:path";
import swaggerJSDoc from "swagger-jsdoc";

/**
 * Documentation OpenAPI 3 de l'API.
 * - Les schémas réutilisables (Oeuvre, Erreur…) sont définis ici.
 * - Chaque route est documentée par un commentaire @openapi juste au-dessus d'elle,
 *   dans les fichiers src/routes/*.ts : la documentation reste à côté du code.
 * Swagger UI : http://localhost:5000/api-docs
 */
const reponseErreur = (description: string, exemple: object) => ({
  description,
  content: { "application/json": { schema: { $ref: "#/components/schemas/Erreur" }, example: exemple } },
});

const definition = {
  openapi: "3.0.3",
  info: {
    title: "CinéTunis Rank – API",
    version: "1.0.0",
    description:
      "API REST de CinéTunis Rank : catalogue, notes et classement des films et séries tunisiens.\n\n" +
      "Toutes les erreurs suivent le même format (schéma `Erreur`).\n\n" +
      "**Routes protégées (🔒)** : connectez-vous avec `POST /api/auth/login`, copiez le `token`, " +
      "cliquez sur **Authorize** et collez-le. Compte admin de test : `admin@cinetunis.test` / `Admin123!`.",
  },
  servers: [{ url: "http://localhost:5000", description: "Développement local" }],
  tags: [
    { name: "Authentification", description: "Inscription, connexion (JWT) et profil" },
    { name: "Œuvres", description: "Films et séries : catalogue, fiche, CRUD et classement" },
    { name: "Personnes", description: "Réalisateurs, réalisatrices, acteurs et actrices" },
    { name: "Avis", description: "Notes et commentaires des utilisateurs (un avis par œuvre et par utilisateur)" },
    { name: "Watchlist", description: "Œuvres que l'utilisateur connecté veut regarder" },
    { name: "Santé", description: "État de l'API" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    parameters: {
      IdOeuvre: {
        name: "id", in: "path", required: true, description: "Identifiant de l'œuvre",
        schema: { type: "integer", minimum: 1, example: 1 },
      },
      IdPersonne: {
        name: "id", in: "path", required: true, description: "Identifiant de la personne",
        schema: { type: "integer", minimum: 1, example: 1 },
      },
      IdAvis: {
        name: "id", in: "path", required: true, description: "Identifiant de l'avis",
        schema: { type: "integer", minimum: 1, example: 1 },
      },
      OeuvreIdWatchlist: {
        name: "oeuvreId", in: "path", required: true, description: "Identifiant de l'œuvre",
        schema: { type: "integer", minimum: 1, example: 5 },
      },
      Type: {
        name: "type", in: "query", description: "Type d'œuvre (insensible à la casse)",
        schema: { type: "string", enum: ["FILM", "SERIE"] },
      },
      Genre: {
        name: "genre", in: "query", description: "Genre (insensible à la casse)",
        schema: { type: "string", enum: ["DRAME", "COMEDIE", "HISTORIQUE", "DOCUMENTAIRE", "THRILLER", "ROMANCE", "AUTRE"] },
      },
      // Pas de valeur « example » sur les filtres facultatifs : Swagger UI les pré-remplirait dans « Try it out ».
      Annee: { name: "annee", in: "query", description: "Année exacte (ex. 2019)", schema: { type: "integer" } },
      AnneeMin: { name: "anneeMin", in: "query", description: "Année minimale incluse (ex. 2010)", schema: { type: "integer" } },
      AnneeMax: { name: "anneeMax", in: "query", description: "Année maximale incluse (ex. 2019)", schema: { type: "integer" } },
    },
    responses: {
      BadRequest: reponseErreur("Données invalides", {
        status: 400, message: "Les données envoyées sont invalides.",
        errors: [{ champ: "annee", message: "L'année doit être comprise entre 1920 et 2026." }],
      }),
      Unauthorized: reponseErreur("Non connecté : token absent, invalide ou expiré", {
        status: 401, message: "Vous devez être connecté (token manquant).", errors: [],
      }),
      Forbidden: reponseErreur("Connecté, mais sans le droit nécessaire", {
        status: 403, message: "Action réservée aux administrateurs.", errors: [],
      }),
      NotFound: reponseErreur("Ressource introuvable", { status: 404, message: "Aucune œuvre avec l'id 999.", errors: [] }),
      Conflict: reponseErreur("Conflit avec des données existantes", {
        status: 409,
        message: "Impossible de supprimer cette personne : elle a réalisé 3 œuvres. Changez d'abord le réalisateur de ces œuvres.",
        errors: [],
      }),
    },
    schemas: {
      Erreur: {
        type: "object",
        required: ["status", "message", "errors"],
        properties: {
          status: { type: "integer", example: 400 },
          message: { type: "string", example: "Les données envoyées sont invalides." },
          errors: {
            type: "array",
            items: {
              type: "object",
              properties: { champ: { type: "string", example: "titre" }, message: { type: "string", example: "Le titre doit contenir au moins 2 caractères." } },
            },
          },
        },
      },
      PersonneResume: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          prenom: { type: "string", example: "Kaouther" },
          nom: { type: "string", example: "Ben Hania" },
          photoUrl: { type: "string", nullable: true, example: null },
        },
      },
      Oeuvre: {
        type: "object",
        description: "Œuvre telle qu'elle apparaît dans les listes",
        properties: {
          id: { type: "integer", example: 1 },
          titre: { type: "string", example: "Les Filles d'Olfa" },
          titreOriginal: { type: "string", nullable: true, example: "بنات ألفة" },
          type: { type: "string", enum: ["FILM", "SERIE"], example: "FILM" },
          annee: { type: "integer", example: 2023 },
          genre: { type: "string", example: "DOCUMENTAIRE" },
          synopsis: { type: "string", example: "Olfa, mère tunisienne de quatre filles, voit ses deux aînées disparaître…" },
          dureeMinutes: { type: "integer", nullable: true, example: 107, description: "Renseigné pour un film" },
          nbEpisodes: { type: "integer", nullable: true, example: null, description: "Renseigné pour une série" },
          afficheUrl: { type: "string", nullable: true, example: "https://image.tmdb.org/t/p/w342/pEP7n1xxaDTlRIz2dk1VG4XnaVq.jpg" },
          imageFondUrl: { type: "string", nullable: true, example: null },
          realisateurId: { type: "integer", example: 1 },
          realisateur: { $ref: "#/components/schemas/PersonneResume" },
          noteMoyenne: { type: "number", nullable: true, example: 4.83, description: "Calculée à partir des avis (null si aucun avis)" },
          nbAvis: { type: "integer", example: 6 },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      OeuvreDetail: {
        allOf: [
          { $ref: "#/components/schemas/Oeuvre" },
          {
            type: "object",
            properties: {
              repartition: {
                type: "object", description: "Nombre d'avis pour chaque note",
                example: { "1": 0, "2": 0, "3": 0, "4": 1, "5": 5 },
                additionalProperties: { type: "integer" },
              },
              acteurs: {
                type: "array",
                items: {
                  allOf: [
                    { $ref: "#/components/schemas/PersonneResume" },
                    { type: "object", properties: { personnage: { type: "string", nullable: true, example: "Olfa" } } },
                  ],
                },
              },
            },
          },
        ],
      },
      OeuvreInput: {
        type: "object",
        description: "Corps de création ou de modification. `dureeMinutes` est obligatoire pour un FILM, `nbEpisodes` pour une SERIE.",
        required: ["titre", "type", "annee", "genre", "synopsis", "realisateurId"],
        properties: {
          titre: { type: "string", minLength: 2, maxLength: 150, example: "Les Silences du palais" },
          titreOriginal: { type: "string", maxLength: 150, nullable: true, example: "صمت القصور" },
          type: { type: "string", enum: ["FILM", "SERIE"], example: "FILM" },
          annee: { type: "integer", minimum: 1920, description: "Entre 1920 et l'année en cours", example: 1994 },
          genre: { type: "string", enum: ["DRAME", "COMEDIE", "HISTORIQUE", "DOCUMENTAIRE", "THRILLER", "ROMANCE", "AUTRE"], example: "DRAME" },
          synopsis: { type: "string", minLength: 20, maxLength: 2000, example: "Alia, chanteuse, revient au palais où elle a grandi parmi les servantes." },
          dureeMinutes: { type: "integer", minimum: 1, maximum: 600, nullable: true, example: 124 },
          nbEpisodes: { type: "integer", minimum: 1, nullable: true, example: null },
          afficheUrl: { type: "string", format: "uri", nullable: true, example: "https://image.tmdb.org/t/p/w342/c8QQRaI3k3LNUqYKmlKldhLpgYK.jpg" },
          imageFondUrl: { type: "string", format: "uri", nullable: true, example: null },
          realisateurId: { type: "integer", example: 4 },
          acteurs: {
            type: "array",
            items: {
              type: "object", required: ["personneId"],
              properties: { personneId: { type: "integer", example: 16 }, personnage: { type: "string", nullable: true, example: "Alia jeune" } },
            },
          },
        },
      },
      ListeOeuvres: {
        type: "object",
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/Oeuvre" } },
          page: { type: "integer", example: 1 },
          limit: { type: "integer", example: 12 },
          total: { type: "integer", example: 22 },
          totalPages: { type: "integer", example: 2 },
        },
      },
      Personne: {
        type: "object",
        description: "Personne telle qu'elle apparaît dans les listes",
        properties: {
          id: { type: "integer", example: 16 },
          prenom: { type: "string", example: "Hend" },
          nom: { type: "string", example: "Sabry" },
          role: { type: "string", enum: ["REALISATEUR", "ACTEUR", "LES_DEUX"], example: "ACTEUR" },
          dateNaissance: { type: "string", format: "date-time", nullable: true, example: null },
          biographie: { type: "string", nullable: true, example: null },
          photoUrl: { type: "string", nullable: true, example: "https://image.tmdb.org/t/p/w185/o8Cn0nzoUpsA6d8dORsZJWGVTCB.jpg" },
          nbRealisations: { type: "integer", example: 0, description: "Nombre d'œuvres réalisées" },
          nbRoles: { type: "integer", example: 3, description: "Nombre de rôles joués" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      OeuvreFilmographie: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          titre: { type: "string", example: "Les Filles d'Olfa" },
          type: { type: "string", enum: ["FILM", "SERIE"], example: "FILM" },
          annee: { type: "integer", example: 2023 },
          genre: { type: "string", example: "DOCUMENTAIRE" },
          afficheUrl: { type: "string", nullable: true },
        },
      },
      PersonneDetail: {
        type: "object",
        properties: {
          id: { type: "integer", example: 16 },
          prenom: { type: "string", example: "Hend" },
          nom: { type: "string", example: "Sabry" },
          role: { type: "string", enum: ["REALISATEUR", "ACTEUR", "LES_DEUX"], example: "ACTEUR" },
          dateNaissance: { type: "string", format: "date-time", nullable: true },
          biographie: { type: "string", nullable: true },
          photoUrl: { type: "string", nullable: true },
          filmographie: {
            type: "object",
            properties: {
              realisations: { type: "array", items: { $ref: "#/components/schemas/OeuvreFilmographie" } },
              roles: {
                type: "array",
                items: {
                  allOf: [
                    { $ref: "#/components/schemas/OeuvreFilmographie" },
                    { type: "object", properties: { personnage: { type: "string", nullable: true, example: "Olfa" } } },
                  ],
                },
              },
            },
          },
        },
      },
      PersonneInput: {
        type: "object",
        required: ["prenom", "nom", "role"],
        properties: {
          prenom: { type: "string", minLength: 1, maxLength: 80, example: "Moufida" },
          nom: { type: "string", minLength: 1, maxLength: 80, example: "Tlatli" },
          role: { type: "string", enum: ["REALISATEUR", "ACTEUR", "LES_DEUX"], example: "REALISATEUR" },
          dateNaissance: { type: "string", format: "date", nullable: true, description: "AAAA-MM-JJ, dans le passé", example: "1947-08-04" },
          biographie: { type: "string", maxLength: 2000, nullable: true, example: "Réalisatrice et monteuse tunisienne." },
          photoUrl: { type: "string", format: "uri", nullable: true, example: null },
        },
      },
      ListePersonnes: {
        type: "object",
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/Personne" } },
          page: { type: "integer", example: 1 },
          limit: { type: "integer", example: 12 },
          total: { type: "integer", example: 29 },
          totalPages: { type: "integer", example: 3 },
        },
      },
      InscriptionInput: {
        type: "object",
        required: ["email", "pseudo", "motDePasse"],
        properties: {
          email: { type: "string", format: "email", example: "lina@exemple.tn" },
          pseudo: { type: "string", minLength: 3, maxLength: 30, description: "Lettres, chiffres, . _ -", example: "Lina.B" },
          motDePasse: { type: "string", format: "password", minLength: 8, description: "Au moins une lettre et un chiffre", example: "Cinema2024" },
        },
      },
      ConnexionInput: {
        type: "object",
        required: ["email", "motDePasse"],
        properties: {
          email: { type: "string", format: "email", example: "admin@cinetunis.test" },
          motDePasse: { type: "string", format: "password", example: "Admin123!" },
        },
      },
      Utilisateur: {
        type: "object",
        description: "Utilisateur sans son mot de passe",
        properties: {
          id: { type: "integer", example: 1 },
          email: { type: "string", example: "admin@cinetunis.test" },
          pseudo: { type: "string", example: "admin" },
          role: { type: "string", enum: ["USER", "ADMIN"], example: "ADMIN" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      ReponseAuth: {
        type: "object",
        properties: {
          token: { type: "string", description: "JWT à envoyer dans le header Authorization: Bearer <token>", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…" },
          utilisateur: { $ref: "#/components/schemas/Utilisateur" },
        },
      },
      Profil: {
        allOf: [
          { $ref: "#/components/schemas/Utilisateur" },
          {
            type: "object",
            properties: {
              nbAvis: { type: "integer", example: 1 },
              nbWatchlist: { type: "integer", example: 2 },
              avis: {
                type: "array",
                description: "Mes avis, les plus récents d'abord",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "integer", example: 12 },
                    note: { type: "integer", example: 5 },
                    commentaire: { type: "string", example: "Un film bouleversant, entre documentaire et fiction." },
                    dateCreation: { type: "string", format: "date-time" },
                    oeuvre: { $ref: "#/components/schemas/OeuvreFilmographie" },
                  },
                },
              },
            },
          },
        ],
      },
      AvisInput: {
        type: "object",
        required: ["note", "commentaire"],
        properties: {
          note: { type: "integer", minimum: 1, maximum: 5, example: 5 },
          commentaire: { type: "string", minLength: 10, maxLength: 500, example: "Un film bouleversant, entre documentaire et fiction." },
        },
      },
      Avis: {
        type: "object",
        properties: {
          id: { type: "integer", example: 12 },
          note: { type: "integer", example: 5 },
          commentaire: { type: "string", example: "Un film bouleversant, entre documentaire et fiction." },
          dateCreation: { type: "string", format: "date-time" },
          oeuvreId: { type: "integer", example: 1 },
          utilisateurId: { type: "integer", example: 2 },
          utilisateur: {
            type: "object", description: "Auteur (pseudo seulement, jamais l'email)",
            properties: { id: { type: "integer", example: 2 }, pseudo: { type: "string", example: "Sarra_T" } },
          },
        },
      },
      ListeAvis: {
        type: "object",
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/Avis" } },
          page: { type: "integer", example: 1 },
          limit: { type: "integer", example: 12 },
          total: { type: "integer", example: 6 },
          totalPages: { type: "integer", example: 1 },
        },
      },
      ElementWatchlist: {
        type: "object",
        properties: {
          dateAjout: { type: "string", format: "date-time" },
          oeuvre: { $ref: "#/components/schemas/Oeuvre" },
        },
      },
      LigneClassement: {
        type: "object",
        properties: {
          rang: { type: "integer", example: 1 },
          noteMoyenne: { type: "number", example: 4.83 },
          nbAvis: { type: "integer", example: 6 },
          oeuvre: { $ref: "#/components/schemas/Oeuvre" },
        },
      },
    },
  },
};

// Fichiers qui contiennent les commentaires @openapi (.ts en développement, .js après compilation)
const sources = ["../app.{ts,js}", "../routes/*.{ts,js}"].map((p) => path.join(__dirname, p).replace(/\\/g, "/"));

export const swaggerSpec = swaggerJSDoc({ definition, apis: sources });
