import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { ApiError } from "../lib/api-error";
import type { ListePersonnesQuery, PersonneInput } from "../schemas/personne.schema";

/** Champs d'une œuvre affichés dans une filmographie */
const oeuvreResume = {
  select: { id: true, titre: true, type: true, annee: true, genre: true, afficheUrl: true },
} as const;

/** Données à écrire en base (la date arrive en texte « AAAA-MM-JJ ») */
function versDonnees(data: PersonneInput) {
  return {
    prenom: data.prenom,
    nom: data.nom,
    role: data.role,
    dateNaissance: data.dateNaissance ? new Date(data.dateNaissance) : null,
    biographie: data.biographie ?? null,
    photoUrl: data.photoUrl ?? null,
  };
}

async function existeOu404(id: number) {
  const trouve = await prisma.personne.findUnique({ where: { id }, select: { id: true } });
  if (!trouve) throw ApiError.introuvable(`Aucune personne avec l'id ${id}.`);
}

export const personneService = {
  /** GET /api/personnes : liste paginée, filtrée par rôle et par nom */
  async lister(f: ListePersonnesQuery) {
    const where: Prisma.PersonneWhereInput = {};
    // Une personne « LES_DEUX » est à la fois réalisatrice et actrice
    if (f.role) where.role = f.role === "LES_DEUX" ? "LES_DEUX" : { in: [f.role, "LES_DEUX"] };
    if (f.q) {
      where.OR = [
        { nom: { contains: f.q, mode: "insensitive" } },
        { prenom: { contains: f.q, mode: "insensitive" } },
      ];
    }

    const [total, personnes] = await prisma.$transaction([
      prisma.personne.count({ where }),
      prisma.personne.findMany({
        where,
        orderBy: [{ nom: "asc" }, { prenom: "asc" }],
        skip: (f.page - 1) * f.limit,
        take: f.limit,
        include: { _count: { select: { realisations: true, roles: true } } },
      }),
    ]);

    return {
      data: personnes.map(({ _count, ...p }) => ({ ...p, nbRealisations: _count.realisations, nbRoles: _count.roles })),
      page: f.page,
      limit: f.limit,
      total,
      totalPages: Math.ceil(total / f.limit),
    };
  },

  /** GET /api/personnes/:id : fiche avec filmographie (BF-12) */
  async obtenir(id: number) {
    const personne = await prisma.personne.findUnique({
      where: { id },
      include: {
        realisations: { ...oeuvreResume, orderBy: { annee: "desc" } },
        roles: { include: { oeuvre: oeuvreResume }, orderBy: { oeuvre: { annee: "desc" } } },
      },
    });
    if (!personne) throw ApiError.introuvable(`Aucune personne avec l'id ${id}.`);

    const { realisations, roles, ...reste } = personne;
    return {
      ...reste,
      filmographie: {
        realisations,
        roles: roles.map((r) => ({ ...r.oeuvre, personnage: r.personnage })),
      },
    };
  },

  /** POST /api/personnes (BF-13) */
  async creer(data: PersonneInput) {
    const creee = await prisma.personne.create({ data: versDonnees(data) });
    return this.obtenir(creee.id);
  },

  /** PUT /api/personnes/:id (BF-13) */
  async modifier(id: number, data: PersonneInput) {
    await existeOu404(id);
    await prisma.personne.update({ where: { id }, data: versDonnees(data) });
    return this.obtenir(id);
  },

  /**
   * DELETE /api/personnes/:id (BF-13)
   * Refusé (409) si la personne a encore réalisé des œuvres : une œuvre doit toujours avoir un réalisateur.
   * Ses rôles d'acteur, eux, sont supprimés avec elle (cascade).
   */
  async supprimer(id: number) {
    await existeOu404(id);
    const nb = await prisma.oeuvre.count({ where: { realisateurId: id } });
    if (nb > 0) {
      throw ApiError.conflit(
        `Impossible de supprimer cette personne : elle a réalisé ${nb} œuvre${nb > 1 ? "s" : ""}. ` +
          "Changez d'abord le réalisateur de ces œuvres.",
      );
    }
    await prisma.personne.delete({ where: { id } });
  },
};
