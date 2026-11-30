import { z } from "zod";

// Messages de validation par défaut en français
z.config(z.locales.fr());

export const TYPES = ["FILM", "SERIE"] as const;
export const GENRES = ["DRAME", "COMEDIE", "HISTORIQUE", "DOCUMENTAIRE", "THRILLER", "ROMANCE", "AUTRE"] as const;

const anneeActuelle = () => new Date().getFullYear();

// Accepte « film », « Film » ou « FILM » dans l'URL
const enMajuscules = (v: unknown) => (typeof v === "string" ? v.toUpperCase() : v);
const typeQuery = z.preprocess(enMajuscules, z.enum(TYPES)).optional();
const genreQuery = z.preprocess(enMajuscules, z.enum(GENRES)).optional();

/** Paramètre :id dans l'URL */
const MESSAGE_ID = "L'identifiant doit être un entier positif.";
export const idParamsSchema = z.object({
  id: z.coerce.number({ error: MESSAGE_ID }).int({ error: MESSAGE_ID }).positive({ error: MESSAGE_ID }),
});

/** Corps de POST et PUT /api/oeuvres (mêmes règles que le formulaire Angular) */
export const oeuvreInputSchema = z
  .object({
    titre: z.string().trim().min(2, { error: "Le titre doit contenir au moins 2 caractères." }).max(150),
    titreOriginal: z.string().trim().max(150).nullish(),
    type: z.enum(TYPES, { error: "Le type doit être FILM ou SERIE." }),
    // Équivalent du validateur Angular anneeValideValidator
    annee: z
      .number({ error: "L'année est obligatoire." })
      .int()
      .refine((a) => a >= 1920 && a <= anneeActuelle(), {
        error: () => `L'année doit être comprise entre 1920 et ${anneeActuelle()}.`,
      }),
    genre: z.enum(GENRES, { error: `Le genre doit être l'un de : ${GENRES.join(", ")}.` }),
    synopsis: z.string().trim().min(20, { error: "Le synopsis doit contenir au moins 20 caractères." }).max(2000),
    dureeMinutes: z.number().int().min(1).max(600).nullish(),
    nbEpisodes: z.number().int().min(1).max(5000).nullish(),
    afficheUrl: z.url({ error: "L'URL de l'affiche est invalide." }).nullish(),
    imageFondUrl: z.url({ error: "L'URL de l'image de fond est invalide." }).nullish(),
    realisateurId: z.number({ error: "Le réalisateur est obligatoire." }).int().positive(),
    acteurs: z
      .array(
        z.object({
          personneId: z.number().int().positive(),
          personnage: z.string().trim().max(100).nullish(),
        }),
      )
      .default([]),
  })
  // Équivalent du validateur de groupe Angular dureeOuEpisodesValidator
  .superRefine((o, ctx) => {
    if (o.type === "FILM" && !o.dureeMinutes) {
      ctx.addIssue({ code: "custom", path: ["dureeMinutes"], message: "La durée est obligatoire pour un film." });
    }
    if (o.type === "SERIE" && !o.nbEpisodes) {
      ctx.addIssue({ code: "custom", path: ["nbEpisodes"], message: "Le nombre d'épisodes est obligatoire pour une série." });
    }
    const ids = o.acteurs.map((a) => a.personneId);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: "custom", path: ["acteurs"], message: "Un acteur ne peut apparaître qu'une fois." });
    }
  });

export type OeuvreInput = z.infer<typeof oeuvreInputSchema>;

/** Filtres communs à la liste et au classement */
const filtres = {
  type: typeQuery,
  genre: genreQuery,
  annee: z.coerce.number().int().optional(),
  anneeMin: z.coerce.number().int().optional(),
  anneeMax: z.coerce.number().int().optional(),
};

/** Query de GET /api/oeuvres */
export const listeQuerySchema = z.object({
  ...filtres,
  q: z.string().trim().min(1).optional(),
  tri: z.enum(["titre", "annee", "recent"]).default("titre"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

/** Query de GET /api/oeuvres/classement */
export const classementQuerySchema = z.object({
  ...filtres,
  minAvis: z.coerce.number().int().min(1).default(3), // BF-07 : au moins 3 avis
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type ListeQuery = z.infer<typeof listeQuerySchema>;
export type ClassementQuery = z.infer<typeof classementQuerySchema>;
