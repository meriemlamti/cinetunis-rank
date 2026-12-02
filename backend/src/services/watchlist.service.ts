import { prisma } from "../lib/prisma";
import { ApiError } from "../lib/api-error";
import { realisateurSelect, statistiques } from "./oeuvre.service";

/** BF-19 : la watchlist est toujours celle de l'utilisateur du token, jamais celle d'un autre. */
export const watchlistService = {
  /** GET /api/watchlist : les œuvres à regarder, la plus récemment ajoutée en premier */
  async lister(utilisateurId: number) {
    const lignes = await prisma.watchlist.findMany({
      where: { utilisateurId },
      orderBy: { dateAjout: "desc" },
      include: { oeuvre: { include: { realisateur: realisateurSelect } } },
    });
    // Même format qu'une œuvre du catalogue (avec sa note moyenne) pour réutiliser les cartes côté Angular
    const stats = await statistiques(lignes.map((l) => l.oeuvreId));
    return lignes.map((l) => ({
      dateAjout: l.dateAjout,
      oeuvre: { ...l.oeuvre, ...(stats.get(l.oeuvreId) ?? { noteMoyenne: null, nbAvis: 0 }) },
    }));
  },

  /** POST /api/watchlist/:oeuvreId */
  async ajouter(utilisateurId: number, oeuvreId: number) {
    const oeuvre = await prisma.oeuvre.findUnique({ where: { id: oeuvreId }, select: { id: true } });
    if (!oeuvre) throw ApiError.introuvable(`Aucune œuvre avec l'id ${oeuvreId}.`);

    const deja = await prisma.watchlist.findUnique({ where: { utilisateurId_oeuvreId: { utilisateurId, oeuvreId } } });
    if (deja) throw ApiError.conflit("Cette œuvre est déjà dans votre watchlist.");

    return prisma.watchlist.create({ data: { utilisateurId, oeuvreId } });
  },

  /** DELETE /api/watchlist/:oeuvreId */
  async retirer(utilisateurId: number, oeuvreId: number) {
    // deleteMany ne lève pas d'erreur : on regarde combien de lignes ont été supprimées
    const { count } = await prisma.watchlist.deleteMany({ where: { utilisateurId, oeuvreId } });
    if (count === 0) throw ApiError.introuvable("Cette œuvre n'est pas dans votre watchlist.");
  },
};
