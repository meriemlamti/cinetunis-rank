import type { ErrorRequestHandler, RequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { ApiError } from "../lib/api-error";

/** Route inconnue → 404 au même format que les autres erreurs. */
export const routeIntrouvable: RequestHandler = (req, res) => {
  res.status(404).json({ status: 404, message: `Route introuvable : ${req.method} ${req.originalUrl}`, errors: [] });
};

/**
 * Gestion centralisée des erreurs.
 * Toutes les erreurs de l'API sortent au format :
 *   { "status": 400, "message": "...", "errors": [{ "champ": "annee", "message": "..." }] }
 * Express 5 transmet ici automatiquement les erreurs des fonctions async.
 */
export const gestionErreurs: ErrorRequestHandler = (err, _req, res, _next) => {
  // Erreur métier lancée par un service
  if (err instanceof ApiError) {
    res.status(err.status).json({ status: err.status, message: err.message, errors: err.errors });
    return;
  }

  // Données invalides (validation zod)
  if (err instanceof ZodError) {
    const errors = err.issues.map((i) => ({ champ: i.path.join(".") || "requête", message: i.message }));
    res.status(400).json({ status: 400, message: "Les données envoyées sont invalides.", errors });
    return;
  }

  // Corps JSON mal formé
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ status: 400, message: "Le corps de la requête n'est pas un JSON valide.", errors: [] });
    return;
  }

  // Erreurs connues de la base de données
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") {
      res.status(404).json({ status: 404, message: "Ressource introuvable.", errors: [] });
      return;
    }
    if (err.code === "P2002") {
      res.status(409).json({ status: 409, message: "Cette valeur existe déjà.", errors: [] });
      return;
    }
    if (err.code === "P2003") {
      res.status(409).json({ status: 409, message: "Opération impossible : des données liées existent.", errors: [] });
      return;
    }
  }

  console.error(err);
  res.status(500).json({ status: 500, message: "Erreur interne du serveur.", errors: [] });
};
