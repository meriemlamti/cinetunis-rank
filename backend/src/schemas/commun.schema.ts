import { z } from "zod";

// Messages de validation par défaut en français (pour tous les schémas)
z.config(z.locales.fr());

/** Accepte « film », « Film » ou « FILM » dans l'URL */
export const enMajuscules = (v: unknown) => (typeof v === "string" ? v.toUpperCase() : v);

/** Paramètre :id dans l'URL, partagé par toutes les ressources */
const MESSAGE_ID = "L'identifiant doit être un entier positif.";
const identifiant = z.coerce.number({ error: MESSAGE_ID }).int({ error: MESSAGE_ID }).positive({ error: MESSAGE_ID });
export const idParamsSchema = z.object({ id: identifiant });

/** Paramètre :oeuvreId de /api/watchlist/:oeuvreId */
export const oeuvreIdParamsSchema = z.object({ oeuvreId: identifiant });

/** Pagination commune aux listes */
export const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
};
