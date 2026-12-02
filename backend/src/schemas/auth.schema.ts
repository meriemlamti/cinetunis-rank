import { z } from "zod";

// Espaces retirés et minuscules AVANT de vérifier le format
// (Admin@CineTunis.test et admin@cinetunis.test sont le même compte)
const emailSchema = z.string().trim().toLowerCase().pipe(z.email({ error: "L'adresse email est invalide." }));

/** Corps de POST /api/auth/register (BF-17) */
export const inscriptionSchema = z.object({
  email: emailSchema,
  pseudo: z
    .string()
    .trim()
    .min(3, { error: "Le pseudo doit contenir au moins 3 caractères." })
    .max(30, { error: "Le pseudo doit contenir au plus 30 caractères." })
    .regex(/^[A-Za-z0-9._-]+$/, { error: "Le pseudo ne peut contenir que des lettres, des chiffres, « . », « _ » et « - »." }),
  // Au moins 8 caractères, dont une lettre et un chiffre
  motDePasse: z
    .string()
    .min(8, { error: "Le mot de passe doit contenir au moins 8 caractères." })
    .max(72, { error: "Le mot de passe doit contenir au plus 72 caractères." }) // limite de bcrypt
    .regex(/[A-Za-z]/, { error: "Le mot de passe doit contenir au moins une lettre." })
    .regex(/[0-9]/, { error: "Le mot de passe doit contenir au moins un chiffre." }),
});

/** Corps de POST /api/auth/login */
export const connexionSchema = z.object({
  email: emailSchema,
  motDePasse: z.string().min(1, { error: "Le mot de passe est obligatoire." }),
});

export type InscriptionInput = z.infer<typeof inscriptionSchema>;
export type ConnexionInput = z.infer<typeof connexionSchema>;
