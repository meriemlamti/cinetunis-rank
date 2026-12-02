import jwt from "jsonwebtoken";
import type { Role } from "@prisma/client";

/** Ce que l'API met dans le token : l'identifiant (sub) et le rôle. Jamais le mot de passe. */
export type UtilisateurConnecte = { id: number; role: Role };

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("La variable d'environnement JWT_SECRET n'est pas définie.");
  return s;
}

/** Crée un token signé, valable JWT_EXPIRES_IN (24h par défaut). */
export function signerToken(u: UtilisateurConnecte) {
  return jwt.sign({ role: u.role }, secret(), {
    subject: String(u.id),
    expiresIn: (process.env.JWT_EXPIRES_IN ?? "24h") as jwt.SignOptions["expiresIn"],
  });
}

/** Vérifie la signature et la date d'expiration. Lance une erreur si le token est invalide. */
export function verifierToken(token: string): UtilisateurConnecte {
  const payload = jwt.verify(token, secret()) as jwt.JwtPayload;
  return { id: Number(payload.sub), role: payload.role as Role };
}
