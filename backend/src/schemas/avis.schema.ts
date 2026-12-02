import { z } from "zod";
import { pagination } from "./commun.schema";

/** Corps de POST /api/oeuvres/:id/avis et PUT /api/avis/:id (BF-08) */
export const avisInputSchema = z.object({
  note: z
    .number({ error: "La note est obligatoire." })
    .int({ error: "La note doit être un nombre entier." })
    .min(1, { error: "La note doit être comprise entre 1 et 5." })
    .max(5, { error: "La note doit être comprise entre 1 et 5." }),
  commentaire: z
    .string({ error: "Le commentaire est obligatoire." })
    .trim()
    .min(10, { error: "Le commentaire doit contenir au moins 10 caractères." })
    .max(500, { error: "Le commentaire doit contenir au plus 500 caractères." }),
});

export type AvisInput = z.infer<typeof avisInputSchema>;

/** Query de GET /api/oeuvres/:id/avis */
export const listeAvisQuerySchema = z.object({
  tri: z.enum(["recent", "note"]).default("recent"),
  ...pagination,
});

export type ListeAvisQuery = z.infer<typeof listeAvisQuerySchema>;
