import { Router } from "express";
import { avisController } from "../controllers/avis.controller";
import { authentifie } from "../middlewares/auth";

/**
 * Routes /api/avis/:id (un avis précis).
 * La liste et la création passent par l'œuvre : /api/oeuvres/:id/avis (voir oeuvre.routes.ts).
 */
export const avisRoutes = Router();

/**
 * @openapi
 * /api/avis/{id}:
 *   get:
 *     tags: [Avis]
 *     summary: Détail d'un avis
 *     parameters:
 *       - $ref: '#/components/parameters/IdAvis'
 *     responses:
 *       200:
 *         description: Avis trouvé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Avis' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
avisRoutes.get("/:id", avisController.obtenir);

/**
 * @openapi
 * /api/avis/{id}:
 *   put:
 *     tags: [Avis]
 *     summary: Modifier mon avis
 *     description: Seul l'auteur de l'avis peut le modifier (403 sinon, même pour un ADMIN).
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/IdAvis'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AvisInput' }
 *     responses:
 *       200:
 *         description: Avis modifié
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Avis' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         description: Ce n'est pas votre avis
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Erreur' }
 *             example: { status: 403, message: Vous ne pouvez modifier que vos propres avis., errors: [] }
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
avisRoutes.put("/:id", authentifie, avisController.modifier);

/**
 * @openapi
 * /api/avis/{id}:
 *   delete:
 *     tags: [Avis]
 *     summary: Supprimer un avis
 *     description: L'auteur peut supprimer son avis ; un ADMIN peut supprimer n'importe quel avis (modération).
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/IdAvis'
 *     responses:
 *       204:
 *         description: Avis supprimé (pas de contenu)
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         description: Ni l'auteur, ni un ADMIN
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Erreur' }
 *             example: { status: 403, message: Vous ne pouvez supprimer que vos propres avis., errors: [] }
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
avisRoutes.delete("/:id", authentifie, avisController.supprimer);
