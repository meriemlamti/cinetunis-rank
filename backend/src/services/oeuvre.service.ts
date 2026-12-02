import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { ApiError } from "../lib/api-error";
import type { ClassementQuery, ListeQuery, OeuvreInput } from "../schemas/oeuvre.schema";

/** Champs renvoyés pour le réalisateur (jamais toute la fiche) */
export const realisateurSelect ={ select: { id: true, prenom: true, nom: true, photoUrl: true } } as const;

const arrondi = (n: number | null) => (n === null ? null : Math.round(n * 100) / 100);

/** Construit le filtre Prisma commun à la liste et au classement. */
function filtreOeuvres(f: Pick<ListeQuery, "type" | "genre" | "annee" | "anneeMin" | "anneeMax"> & { q?: string }) {
  const where: Prisma.OeuvreWhereInput = {};
  if (f.type) where.type = f.type;
  if (f.genre) where.genre = f.genre;
  if (f.annee) where.annee = f.annee;
  else if (f.anneeMin || f.anneeMax) where.annee = { gte: f.anneeMin, lte: f.anneeMax };
  if (f.q) {
    where.OR = [
      { titre: { contains: f.q, mode: "insensitive" } },
      { titreOriginal: { contains: f.q, mode: "insensitive" } },
    ];
  }
  return where;
}

/**
 * Note moyenne et nombre d'avis de plusieurs œuvres, en UNE seule requête SQL (GROUP BY).
 * La moyenne n'est jamais stockée : elle est toujours calculée à partir des avis.
 */
export async function statistiques(oeuvreIds: number[]) {
  const lignes = await prisma.avis.groupBy({
    by: ["oeuvreId"],
    where: { oeuvreId: { in: oeuvreIds } },
    _avg: { note: true },
    _count: { _all: true },
  });
  return new Map(lignes.map((l) => [l.oeuvreId, { noteMoyenne: arrondi(l._avg.note), nbAvis: l._count._all }]));
}

/** Vérifie que le réalisateur et les acteurs existent avant d'écrire en base. */
async function verifierReferences(data: OeuvreInput) {
  const ids = [data.realisateurId, ...data.acteurs.map((a) => a.personneId)];
  const trouvees = await prisma.personne.findMany({ where: { id: { in: ids } }, select: { id: true } });
  const existe = new Set(trouvees.map((p) => p.id));
  const errors = [];
  if (!existe.has(data.realisateurId)) {
    errors.push({ champ: "realisateurId", message: `Aucune personne avec l'id ${data.realisateurId}.` });
  }
  data.acteurs.forEach((a, i) => {
    if (!existe.has(a.personneId)) {
      errors.push({ champ: `acteurs.${i}.personneId`, message: `Aucune personne avec l'id ${a.personneId}.` });
    }
  });
  if (errors.length) throw ApiError.requeteInvalide("Certaines personnes référencées n'existent pas.", errors);
}

/** Données à écrire en base : un film n'a pas d'épisodes, une série n'a pas de durée. */
function versDonnees(data: OeuvreInput) {
  return {
    titre: data.titre,
    titreOriginal: data.titreOriginal ?? null,
    type: data.type,
    annee: data.annee,
    genre: data.genre,
    synopsis: data.synopsis,
    dureeMinutes: data.type === "FILM" ? data.dureeMinutes! : null,
    nbEpisodes: data.type === "SERIE" ? data.nbEpisodes! : null,
    afficheUrl: data.afficheUrl ?? null,
    imageFondUrl: data.imageFondUrl ?? null,
    realisateurId: data.realisateurId,
  };
}

async function existeOu404(id: number) {
  const trouve = await prisma.oeuvre.findUnique({ where: { id }, select: { id: true } });
  if (!trouve) throw ApiError.introuvable(`Aucune œuvre avec l'id ${id}.`);
}

export const oeuvreService = {
  /** GET /api/oeuvres : liste paginée et filtrée (BF-01, BF-02, BF-03) */
  async lister(f: ListeQuery) {
    const where = filtreOeuvres(f);
    const orderBy: Prisma.OeuvreOrderByWithRelationInput =
      f.tri === "annee" ? { annee: "desc" } : f.tri === "recent" ? { createdAt: "desc" } : { titre: "asc" };

    const [total, oeuvres] = await prisma.$transaction([
      prisma.oeuvre.count({ where }),
      prisma.oeuvre.findMany({
        where,
        orderBy,
        skip: (f.page - 1) * f.limit,
        take: f.limit,
        include: { realisateur: realisateurSelect },
      }),
    ]);

    const stats = await statistiques(oeuvres.map((o) => o.id));
    return {
      data: oeuvres.map((o) => ({ ...o, ...(stats.get(o.id) ?? { noteMoyenne: null, nbAvis: 0 }) })),
      page: f.page,
      limit: f.limit,
      total,
      totalPages: Math.ceil(total / f.limit),
    };
  },

  /** GET /api/oeuvres/:id : fiche complète (BF-04) */
  async obtenir(id: number) {
    const oeuvre = await prisma.oeuvre.findUnique({
      where: { id },
      include: {
        realisateur: realisateurSelect,
        acteurs: { include: { personne: { select: { id: true, prenom: true, nom: true, photoUrl: true } } } },
      },
    });
    if (!oeuvre) throw ApiError.introuvable(`Aucune œuvre avec l'id ${id}.`);

    // Répartition des notes de 1 à 5 (barres de la fiche)
    const parNote = await prisma.avis.groupBy({ by: ["note"], where: { oeuvreId: id }, _count: { _all: true } });
    const repartition: Record<string, number> = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
    parNote.forEach((l) => (repartition[String(l.note)] = l._count._all));

    const stats = (await statistiques([id])).get(id) ?? { noteMoyenne: null, nbAvis: 0 };
    const { acteurs, ...reste } = oeuvre;
    return {
      ...reste,
      ...stats,
      repartition,
      acteurs: acteurs.map((a) => ({ ...a.personne, personnage: a.personnage })),
    };
  },

  /** POST /api/oeuvres (BF-14) */
  async creer(data: OeuvreInput) {
    await verifierReferences(data);
    const cree = await prisma.oeuvre.create({
      data: {
        ...versDonnees(data),
        acteurs: { create: data.acteurs.map((a) => ({ personneId: a.personneId, personnage: a.personnage ?? null })) },
      },
    });
    return this.obtenir(cree.id);
  },

  /** PUT /api/oeuvres/:id : remplace toute l'œuvre, distribution comprise (BF-15, BF-16) */
  async modifier(id: number, data: OeuvreInput) {
    await existeOu404(id);
    await verifierReferences(data);
    await prisma.$transaction([
      prisma.oeuvreActeur.deleteMany({ where: { oeuvreId: id } }),
      prisma.oeuvre.update({
        where: { id },
        data: {
          ...versDonnees(data),
          acteurs: { create: data.acteurs.map((a) => ({ personneId: a.personneId, personnage: a.personnage ?? null })) },
        },
      }),
    ]);
    return this.obtenir(id);
  },

  /** DELETE /api/oeuvres/:id : les avis, la distribution et les watchlists liés partent aussi (cascade) */
  async supprimer(id: number) {
    await existeOu404(id);
    await prisma.oeuvre.delete({ where: { id } });
  },

  /**
   * GET /api/oeuvres/classement (BF-05, BF-06, BF-07)
   * Tri : note moyenne décroissante, puis nombre d'avis en cas d'égalité, puis ordre d'ajout.
   * Seules les œuvres avec au moins `minAvis` avis sont classées.
   */
  async classement(f: ClassementQuery) {
    const lignes = await prisma.avis.groupBy({
      by: ["oeuvreId"],
      where: { oeuvre: filtreOeuvres(f) },
      _avg: { note: true },
      _count: { note: true },
      having: { note: { _count: { gte: f.minAvis } } },
      // 3e critère fixe : sans lui, deux œuvres à égalité parfaite pourraient changer d'ordre à chaque appel
      orderBy: [{ _avg: { note: "desc" } }, { _count: { note: "desc" } }, { oeuvreId: "asc" }],
      take: f.limit,
    });

    const oeuvres = await prisma.oeuvre.findMany({
      where: { id: { in: lignes.map((l) => l.oeuvreId) } },
      include: { realisateur: realisateurSelect },
    });
    const parId = new Map(oeuvres.map((o) => [o.id, o]));

    return lignes.map((l, i) => ({
      rang: i + 1,
      noteMoyenne: arrondi(l._avg.note),
      nbAvis: l._count.note,
      oeuvre: parId.get(l.oeuvreId)!,
    }));
  },
};
