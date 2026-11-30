import { Router } from "express";
import { oeuvreController } from "../controllers/oeuvre.controller";

export const oeuvreRoutes = Router();

// Les routes POST, PUT et DELETE seront réservées aux administrateurs
// à l'étape « Authentification JWT et rôles » (feature/api-auth).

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
 * /api/oeuvres:
 *   post:
 *     tags: [Œuvres]
 *     summary: Créer une œuvre
 *     description: >
 *       Crée un film ou une série avec sa distribution.
 *       Règles : année entre 1920 et l'année en cours, durée obligatoire pour un FILM,
 *       nombre d'épisodes obligatoire pour une SERIE, réalisateur et acteurs existants.
 *       (Sera réservé au rôle ADMIN.)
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
 */
oeuvreRoutes.post("/", oeuvreController.creer);

/**
 * @openapi
 * /api/oeuvres/{id}:
 *   put:
 *     tags: [Œuvres]
 *     summary: Modifier une œuvre
 *     description: >
 *       Remplace toutes les informations de l'œuvre, distribution comprise (les avis sont conservés).
 *       Mêmes règles que la création. (Sera réservé au rôle ADMIN.)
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
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
oeuvreRoutes.put("/:id", oeuvreController.modifier);

/**
 * @openapi
 * /api/oeuvres/{id}:
 *   delete:
 *     tags: [Œuvres]
 *     summary: Supprimer une œuvre
 *     description: >
 *       Supprime l'œuvre ainsi que ses avis, sa distribution et sa présence dans les watchlists (suppression en cascade).
 *       (Sera réservé au rôle ADMIN.)
 *     parameters:
 *       - $ref: '#/components/parameters/IdOeuvre'
 *     responses:
 *       204:
 *         description: Œuvre supprimée (pas de contenu)
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
oeuvreRoutes.delete("/:id", oeuvreController.supprimer);
