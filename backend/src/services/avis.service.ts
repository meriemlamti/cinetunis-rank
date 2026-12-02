import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { ApiError } from "../lib/api-error";
import type { UtilisateurConnecte } from "../lib/jwt";
import type { AvisInput, ListeAvisQuery } from "../schemas/avis.schema";

/** Un avis est toujours renvoyé avec le pseudo de son auteur (jamais son email). */
const avecAuteur = { utilisateur: { select: { id: true, pseudo: true } } } as const;

async function oeuvreExisteOu404(oeuvreId: number) {
  const trouve = await prisma.oeuvre.findUnique({ where: { id: oeuvreId }, select: { id: true } });
  if (!trouve) throw ApiError.introuvable(`Aucune œuvre avec l'id ${oeuvreId}.`);
}

async function avisOu404(id: number) {
  const avis = await prisma.avis.findUnique({ where: { id } });
  if (!avis) throw ApiError.introuvable(`Aucun avis avec l'id ${id}.`);
  return avis;
}

export const avisService = {
  /** GET /api/oeuvres/:id/avis : avis d'une œuvre, paginés */
  async listerParOeuvre(oeuvreId: number, f: ListeAvisQuery) {
    await oeuvreExisteOu404(oeuvreId);
    const where = { oeuvreId };
    const orderBy: Prisma.AvisOrderByWithRelationInput[] =
      f.tri === "note" ? [{ note: "desc" }, { dateCreation: "desc" }] : [{ dateCreation: "desc" }];

    const [total, avis] = await prisma.$transaction([
      prisma.avis.count({ where }),
      prisma.avis.findMany({ where, orderBy, skip: (f.page - 1) * f.limit, take: f.limit, include: avecAuteur }),
    ]);
    return { data: avis, page: f.page, limit: f.limit, total, totalPages: Math.ceil(total / f.limit) };
  },

  /** GET /api/avis/:id */
  async obtenir(id: number) {
    const avis = await prisma.avis.findUnique({ where: { id }, include: avecAuteur });
    if (!avis) throw ApiError.introuvable(`Aucun avis avec l'id ${id}.`);
    return avis;
  },

  /** POST /api/oeuvres/:id/avis (BF-08, BF-09) : l'auteur est l'utilisateur du token */
  async creer(oeuvreId: number, utilisateurId: number, data: AvisInput) {
    await oeuvreExisteOu404(oeuvreId);
    // BF-09 : un seul avis par utilisateur et par œuvre (aussi garanti par @@unique dans la base)
    const dejaDonne = await prisma.avis.findUnique({
      where: { utilisateurId_oeuvreId: { utilisateurId, oeuvreId } },
      select: { id: true },
    });
    if (dejaDonne) {
      throw ApiError.conflit(
        `Vous avez déjà donné votre avis sur cette œuvre (avis ${dejaDonne.id}). Modifiez-le plutôt.`,
      );
    }
    return prisma.avis.create({ data: { ...data, oeuvreId, utilisateurId }, include: avecAuteur });
  },

  /** PUT /api/avis/:id (BF-10) : seul l'auteur peut modifier son avis */
  async modifier(id: number, qui: UtilisateurConnecte, data: AvisInput) {
    const avis = await avisOu404(id);
    if (avis.utilisateurId !== qui.id) throw ApiError.interdit("Vous ne pouvez modifier que vos propres avis.");
    return prisma.avis.update({ where: { id }, data, include: avecAuteur });
  },

  /** DELETE /api/avis/:id (BF-10, BF-11) : l'auteur, ou un ADMIN pour la modération */
  async supprimer(id: number, qui: UtilisateurConnecte) {
    const avis = await avisOu404(id);
    if (avis.utilisateurId !== qui.id && qui.role !== "ADMIN") {
      throw ApiError.interdit("Vous ne pouvez supprimer que vos propres avis.");
    }
    await prisma.avis.delete({ where: { id } });
  },
};
