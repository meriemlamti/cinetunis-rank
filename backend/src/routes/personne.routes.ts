import { Router } from "express";
import { personneController } from "../controllers/personne.controller";
import { adminSeulement, authentifie } from "../middlewares/auth";

export const personneRoutes = Router();

// Lecture publique ; création, modification et suppression réservées aux administrateurs
// (authentifie vérifie le token → 401, adminSeulement vérifie le rôle → 403).

/**
 * @openapi
 * /api/personnes:
 *   get:
 *     tags: [Personnes]
 *     summary: Lister les personnes
 *     description: >
 *       Réalisateurs, réalisatrices, acteurs et actrices, triés par nom.
 *       Le filtre `role=REALISATEUR` (ou `ACTEUR`) inclut aussi les personnes `LES_DEUX`.
 *     parameters:
 *       - name: role
 *         in: query
 *         description: Rôle (insensible à la casse)
 *         schema: { type: string, enum: [REALISATEUR, ACTEUR, LES_DEUX] }
 *       - name: q
 *         in: query
 *         description: Recherche dans le nom ou le prénom, insensible à la casse (ex. sabry)
 *         schema: { type: string }
 *       - name: page
 *         in: query
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - name: limit
 *         in: query
 *         schema: { type: integer, minimum: 1, maximum: 50, default: 12 }
 *     responses:
 *       200:
 *         description: Page de résultats
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ListePersonnes' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 */
personneRoutes.get("/", personneController.lister);

/**
 * @openapi
 * /api/personnes/{id}:
 *   get:
 *     tags: [Personnes]
 *     summary: Fiche d'une personne
 *     description: Détail d'une personne avec sa filmographie (œuvres réalisées et rôles joués).
 *     parameters:
 *       - $ref: '#/components/parameters/IdPersonne'
 *     responses:
 *       200:
 *         description: Personne trouvée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PersonneDetail' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
personneRoutes.get("/:id", personneController.obtenir);

/**
 * @openapi
 * /api/personnes:
 *   post:
 *     tags: [Personnes]
 *     summary: Créer une personne
 *     security: [{ bearerAuth: [] }]
 *     description: Ajoute un réalisateur, une actrice… Réservé au rôle ADMIN.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PersonneInput' }
 *     responses:
 *       201:
 *         description: Personne créée. L'en-tête Location contient son URL.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PersonneDetail' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
personneRoutes.post("/", authentifie, adminSeulement, personneController.creer);

/**
 * @openapi
 * /api/personnes/{id}:
 *   put:
 *     tags: [Personnes]
 *     summary: Modifier une personne
 *     security: [{ bearerAuth: [] }]
 *     description: Remplace toutes les informations de la personne. Réservé au rôle ADMIN.
 *     parameters:
 *       - $ref: '#/components/parameters/IdPersonne'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PersonneInput' }
 *     responses:
 *       200:
 *         description: Personne modifiée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PersonneDetail' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
personneRoutes.put("/:id", authentifie, adminSeulement, personneController.modifier);

/**
 * @openapi
 * /api/personnes/{id}:
 *   delete:
 *     tags: [Personnes]
 *     summary: Supprimer une personne
 *     security: [{ bearerAuth: [] }]
 *     description: >
 *       Supprime la personne et ses rôles d'acteur.
 *       Refusé avec 409 si elle a encore réalisé des œuvres. Réservé au rôle ADMIN.
 *     parameters:
 *       - $ref: '#/components/parameters/IdPersonne'
 *     responses:
 *       204:
 *         description: Personne supprimée (pas de contenu)
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 */
personneRoutes.delete("/:id", authentifie, adminSeulement, personneController.supprimer);
