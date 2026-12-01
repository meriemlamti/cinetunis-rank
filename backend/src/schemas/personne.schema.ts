import { z } from "zod";
import { enMajuscules, pagination } from "./commun.schema";

export const ROLES_PERSONNE = ["REALISATEUR", "ACTEUR", "LES_DEUX"] as const;

/** Corps de POST et PUT /api/personnes */
export const personneInputSchema = z.object({
  prenom: z.string().trim().min(1, { error: "Le prénom est obligatoire." }).max(80),
  nom: z.string().trim().min(1, { error: "Le nom est obligatoire." }).max(80),
  role: z.enum(ROLES_PERSONNE, { error: "Le rôle doit être REALISATEUR, ACTEUR ou LES_DEUX." }),
  // Format AAAA-MM-JJ, et forcément dans le passé (équivalent du validateur Angular dateDansLePasseValidator)
  dateNaissance: z
    .iso.date({ error: "La date de naissance doit être au format AAAA-MM-JJ." })
    .refine((d) => new Date(d) < new Date(), { error: "La date de naissance doit être dans le passé." })
    .nullish(),
  biographie: z.string().trim().max(2000).nullish(),
  photoUrl: z.url({ error: "L'URL de la photo est invalide." }).nullish(),
});

export type PersonneInput = z.infer<typeof personneInputSchema>;

/** Query de GET /api/personnes */
export const listePersonnesQuerySchema = z.object({
  // role=REALISATEUR renvoie aussi les personnes LES_DEUX (idem pour ACTEUR)
  role: z.preprocess(enMajuscules, z.enum(ROLES_PERSONNE)).optional(),
  q: z.string().trim().min(1).optional(),
  ...pagination,
});

export type ListePersonnesQuery = z.infer<typeof listePersonnesQuerySchema>;
