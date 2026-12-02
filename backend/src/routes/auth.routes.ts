import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { authentifie } from "../middlewares/auth";

export const authRoutes = Router();

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Authentification]
 *     summary: Créer un compte
 *     description: >
 *       Crée un compte utilisateur (rôle USER) et renvoie directement un token :
 *       l'utilisateur est connecté dès son inscription.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/InscriptionInput' }
 *     responses:
 *       201:
 *         description: Compte créé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ReponseAuth' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       409:
 *         description: Email ou pseudo déjà utilisé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Erreur' }
 *             example:
 *               status: 409
 *               message: Ce compte existe déjà.
 *               errors: [{ champ: pseudo, message: Ce pseudo est déjà pris. }]
 */
authRoutes.post("/register", authController.inscrire);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Authentification]
 *     summary: Se connecter
 *     description: >
 *       Renvoie un token JWT valable 24 h. Pour l'utiliser dans Swagger, copiez le token,
 *       cliquez sur **Authorize** en haut de la page et collez-le.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ConnexionInput' }
 *     responses:
 *       200:
 *         description: Connexion réussie
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ReponseAuth' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         description: Email ou mot de passe incorrect
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Erreur' }
 *             example: { status: 401, message: Email ou mot de passe incorrect., errors: [] }
 */
authRoutes.post("/login", authController.connecter);

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     tags: [Authentification]
 *     summary: Mon profil
 *     description: Profil de l'utilisateur connecté, avec son nombre d'avis et d'œuvres dans sa watchlist.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Profil
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Profil' }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
authRoutes.get("/me", authentifie, authController.profil);
