import { Router } from "express";
import { oeuvreController } from "../controllers/oeuvre.controller";
import { avisController } from "../controllers/avis.controller";
import { adminSeulement, authentifie } from "../middlewares/auth";

export const oeuvreRoutes = Router();

// Lecture publique ; création, modification et suppression réservées aux administrateurs
// (authentifie vérifie le token → 401, adminSeulement vérifie le rôle → 403).

/**
 * @openapi
 * /api/oeuvres:
 *   get:
 *     tags: [Œuvres]
 *     summary: Lister les œuvres
 *     description: >
 *       Renvoie le catalogue paginé, avec la note moyenne et le nombre d'avis de chaque œuvre.
 *       Filtres combinables par type, genre, année et recherche dans le titre.
 *     parameters:
 *       - $ref: '#/components/parameters/Type'
 *       - $ref: '#/components/parameters/Genre'
 *       - $ref: '#/components/parameters/Annee'
 *       - $ref: '#/components/parameters/AnneeMin'
 *       - $ref: '#/components/parameters/AnneeMax'
 *       - name: q
 *         in: query
 *         description: Recherche dans le titre ou le titre original, insensible à la casse (ex. nouba)
 *         schema: { type: string }
 *       - name: tri
 *         in: query
 *         description: Ordre de la liste
 *         schema: { type: string, enum: [titre, annee, recent], default: titre }
 *       - name: page
 *         in: query
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - name: limit
 *         in: query
 *         description: Nombre d'œuvres par page
 *         schema: { type: integer, minimum: 1, maximum: 50, default: 12 }
 *     responses:
 *       200:
 *         description: Page de résultats
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ListeOeuvres' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 */
oeuvreRoutes.get("/", oeuvreController.lister);

/**
 * @openapi
 * /api/oeuvres/classement:
 *   get:
 *     tags: [Œuvres]
 *     summary: Classement des œuvres
 *     description: >
 *       Œuvres triées par note moyenne décroissante ; en cas d'égalité, celle qui a le plus d'avis passe devant.
 *       Seules les œuvres ayant au moins `minAvis` avis (3 par défaut) sont classées.
 *     parameters:
 *       - $ref: '#/components/parameters/Type'
 *       - $ref: '#/components/parameters/Genre'
 *       - $ref: '#/components/parameters/Annee'
 *       - $ref: '#/components/parameters/AnneeMin'
 *       - $ref: '#/components/parameters/AnneeMax'
 *       - name: minAvis
 *         in: query
 *         description: Nombre minimal d'avis pour être classé
 *         schema: { type: integer, minimum: 1, default: 3 }
 *       - name: limit
 *         in: query
 *         description: Taille du classement (Top N)
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 10 }
 *     responses:
 *       200:
 *         description: Classement, du premier au dernier
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/LigneClassement' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 */
oeuvreRoutes.get("/classement", oeuvreController.classement);

/**
 * @openapi
 * /api/oeuvres/{id}:
 *   get:
 *     tags: [Œuvres]
 *     summary: Fiche d'une œuvre
 *     description: Détail complet d'une œuvre avec son réalisateur, sa distribution, sa note moyenne et la répartition des notes.
 *     parameters:
 *       - $ref: '#/components/parameters/IdOeuvre'
 *     responses:
 *       200:
 *         description: Œuvre trouvée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/OeuvreDetail' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
oeuvreRoutes.get("/:id", oeuvreController.obtenir);

/**
 * @openapi
 * /api/oeuvres/{id}/avis:
 *   get:
 *     tags: [Avis]
 *     summary: Avis d'une œuvre
 *     description: Avis paginés, les plus récents d'abord (ou les mieux notés avec `tri=note`).
 *     parameters:
 *       - $ref: '#/components/parameters/IdOeuvre'
 *       - name: tri
 *         in: query
 *         schema: { type: string, enum: [recent, note], default: recent }
 *       - name: page
 *         in: query
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - name: limit
 *         in: query
 *         schema: { type: integer, minimum: 1, maximum: 50, default: 12 }
 *     responses:
 *       200:
 *         description: Page d'avis
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ListeAvis' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
oeuvreRoutes.get("/:id/avis", avisController.listerParOeuvre);

/**
 * @openapi
 * /api/oeuvres/{id}/avis:
 *   post:
 *     tags: [Avis]
 *     summary: Publier un avis
 *     description: >
 *       Note de 1 à 5 et commentaire de 10 à 500 caractères. L'auteur est l'utilisateur connecté.
 *       Un seul avis par utilisateur et par œuvre (409 sinon).
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/IdOeuvre'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AvisInput' }
 *     responses:
 *       201:
 *         description: Avis publié. L'en-tête Location contient son URL.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Avis' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         description: Avis déjà donné sur cette œuvre
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Erreur' }
 *             example: { status: 409, message: "Vous avez déjà donné votre avis sur cette œuvre (avis 12). Modifiez-le plutôt.", errors: [] }
 */
oeuvreRoutes.post("/:id/avis", authentifie, avisController.creer);

/**
 * @openapi
 * /api/oeuvres:
 *   post:
 *     tags: [Œuvres]
 *     summary: Créer une œuvre
 *     security: [{ bearerAuth: [] }]
 *     description: >
 *       Crée un film ou une série avec sa distribution.
 *       Règles : année entre 1920 et l'année en cours, durée obligatoire pour un FILM,
 *       nombre d'épisodes obligatoire pour une SERIE, réalisateur et acteurs existants.
 *       Réservé au rôle ADMIN.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/OeuvreInput' }
 *     responses:
 *       201:
 *         description: Œuvre créée. L'en-tête Location contient son URL.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/OeuvreDetail' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
oeuvreRoutes.post("/", authentifie, adminSeulement, oeuvreController.creer);

/**
 * @openapi
 * /api/oeuvres/{id}:
 *   put:
 *     tags: [Œuvres]
 *     summary: Modifier une œuvre
 *     security: [{ bearerAuth: [] }]
 *     description: >
 *       Remplace toutes les informations de l'œuvre, distribution comprise (les avis sont conservés).
 *       Mêmes règles que la création. Réservé au rôle ADMIN.
 *     parameters:
 *       - $ref: '#/components/parameters/IdOeuvre'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/OeuvreInput' }
 *     responses:
 *       200:
 *         description: Œuvre modifiée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/OeuvreDetail' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
oeuvreRoutes.put("/:id", authentifie, adminSeulement, oeuvreController.modifier);

/**
 * @openapi
 * /api/oeuvres/{id}:
 *   delete:
 *     tags: [Œuvres]
 *     summary: Supprimer une œuvre
 *     security: [{ bearerAuth: [] }]
 *     description: >
 *       Supprime l'œuvre ainsi que ses avis, sa distribution et sa présence dans les watchlists (suppression en cascade).
 *       Réservé au rôle ADMIN.
 *     parameters:
 *       - $ref: '#/components/parameters/IdOeuvre'
 *     responses:
 *       204:
 *         description: Œuvre supprimée (pas de contenu)
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
oeuvreRoutes.delete("/:id", authentifie, adminSeulement, oeuvreController.supprimer);
