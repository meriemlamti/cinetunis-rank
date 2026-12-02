import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";
import { ApiError } from "../lib/api-error";
import { signerToken } from "../lib/jwt";
import type { ConnexionInput, InscriptionInput } from "../schemas/auth.schema";

/** Champs publics d'un utilisateur : le hash du mot de passe ne sort JAMAIS de l'API. */
const utilisateurPublic = { id: true, email: true, pseudo: true, role: true, createdAt: true } as const;

type UtilisateurPublic = { id: number; role: "USER" | "ADMIN" };

/** Réponse commune à l'inscription et à la connexion : le token + l'utilisateur. */
function reponseConnexion<U extends UtilisateurPublic>(utilisateur: U) {
  return { token: signerToken({ id: utilisateur.id, role: utilisateur.role }), utilisateur };
}

export const authService = {
  /** POST /api/auth/register (BF-17) : le compte créé est toujours un USER. */
  async inscrire(data: InscriptionInput) {
    // Email et pseudo doivent être uniques : on renvoie un 409 qui dit quel champ pose problème
    const existants = await prisma.utilisateur.findMany({
      where: { OR: [{ email: data.email }, { pseudo: { equals: data.pseudo, mode: "insensitive" } }] },
      select: { email: true, pseudo: true },
    });
    const errors = [];
    if (existants.some((u) => u.email === data.email)) {
      errors.push({ champ: "email", message: "Cette adresse email est déjà utilisée." });
    }
    if (existants.some((u) => u.pseudo.toLowerCase() === data.pseudo.toLowerCase())) {
      errors.push({ champ: "pseudo", message: "Ce pseudo est déjà pris." });
    }
    if (errors.length) throw ApiError.conflit("Ce compte existe déjà.", errors);

    const utilisateur = await prisma.utilisateur.create({
      data: { email: data.email, pseudo: data.pseudo, motDePasse: await bcrypt.hash(data.motDePasse, 10) },
      select: utilisateurPublic,
    });
    return reponseConnexion(utilisateur);
  },

  /** POST /api/auth/login (BF-17, BF-18) */
  async connecter(data: ConnexionInput) {
    const trouve = await prisma.utilisateur.findUnique({ where: { email: data.email } });
    // Même message que l'email ou le mot de passe soit faux : on ne révèle pas quels emails existent
    if (!trouve || !(await bcrypt.compare(data.motDePasse, trouve.motDePasse))) {
      throw ApiError.nonAuthentifie("Email ou mot de passe incorrect.");
    }
    const { motDePasse: _hash, ...utilisateur } = trouve;
    return reponseConnexion(utilisateur);
  },

  /** GET /api/auth/me : profil de l'utilisateur connecté, avec ses avis (BF-20). Sa watchlist : GET /api/watchlist. */
  async profil(id: number) {
    const utilisateur = await prisma.utilisateur.findUnique({
      where: { id },
      select: {
        ...utilisateurPublic,
        _count: { select: { avis: true, watchlist: true } },
        avis: {
          orderBy: { dateCreation: "desc" },
          select: {
            id: true, note: true, commentaire: true, dateCreation: true,
            oeuvre: { select: { id: true, titre: true, type: true, annee: true, afficheUrl: true } },
          },
        },
      },
    });
    // Le token peut être encore valide alors que le compte a été supprimé
    if (!utilisateur) throw ApiError.nonAuthentifie("Ce compte n'existe plus.");
    const { _count, ...reste } = utilisateur;
    return { ...reste, nbAvis: _count.avis, nbWatchlist: _count.watchlist };
  },
};
