import { Router } from "express";
import { watchlistController } from "../controllers/watchlist.controller";
import { authentifie } from "../middlewares/auth";

export const watchlistRoutes = Router();

// Toute la watchlist demande d'être connecté : le middleware s'applique à toutes les routes ci-dessous
watchlistRoutes.use(authentifie);

/**
 * @openapi
 * /api/watchlist:
 *   get:
 *     tags: [Watchlist]
 *     summary: Ma watchlist
 *     description: Les œuvres que l'utilisateur connecté veut regarder, la plus récemment ajoutée en premier.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Liste (éventuellement vide)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/ElementWatchlist' }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
watchlistRoutes.get("/", watchlistController.lister);

/**
 * @openapi
 * /api/watchlist/{oeuvreId}:
 *   post:
 *     tags: [Watchlist]
 *     summary: Ajouter une œuvre à ma watchlist
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/OeuvreIdWatchlist'
 *     responses:
 *       201:
 *         description: Œuvre ajoutée
 *         content:
 *           application/json:
 *             example: { utilisateurId: 2, oeuvreId: 5, dateAjout: "2026-12-02T10:00:00.000Z" }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         description: Déjà dans la watchlist
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Erreur' }
 *             example: { status: 409, message: Cette œuvre est déjà dans votre watchlist., errors: [] }
 */
watchlistRoutes.post("/:oeuvreId", watchlistController.ajouter);

/**
 * @openapi
 * /api/watchlist/{oeuvreId}:
 *   delete:
 *     tags: [Watchlist]
 *     summary: Retirer une œuvre de ma watchlist
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/OeuvreIdWatchlist'
 *     responses:
 *       204:
 *         description: Œuvre retirée (pas de contenu)
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         description: L'œuvre n'est pas dans la watchlist
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Erreur' }
 *             example: { status: 404, message: Cette œuvre n'est pas dans votre watchlist., errors: [] }
 */
watchlistRoutes.delete("/:oeuvreId", watchlistController.retirer);
