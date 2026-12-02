import type { RequestHandler } from "express";
import { ApiError } from "../lib/api-error";
import { verifierToken, type UtilisateurConnecte } from "../lib/jwt";

// On ajoute la propriété « utilisateur » au type Request d'Express
declare global {
  namespace Express {
    interface Request {
      utilisateur?: UtilisateurConnecte;
    }
  }
}

/**
 * Vérifie le header « Authorization: Bearer <token> ».
 * Si le token est bon, l'utilisateur est disponible dans req.utilisateur ; sinon → 401.
 */
export const authentifie: RequestHandler = (req, _res, next) => {
  const [schema, token] = (req.headers.authorization ?? "").split(" ");
  if (schema !== "Bearer" || !token) {
    throw ApiError.nonAuthentifie("Vous devez être connecté (token manquant).");
  }
  try {
    req.utilisateur = verifierToken(token);
  } catch {
    throw ApiError.nonAuthentifie("Session invalide ou expirée, reconnectez-vous.");
  }
  next();
};

/** À placer APRÈS authentifie : refuse (403) tout utilisateur qui n'est pas ADMIN. */
export const adminSeulement: RequestHandler = (req, _res, next) => {
  if (req.utilisateur?.role !== "ADMIN") {
    throw ApiError.interdit("Action réservée aux administrateurs.");
  }
  next();
};
