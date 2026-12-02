import type { Request, Response } from "express";
import { watchlistService } from "../services/watchlist.service";
import { oeuvreIdParamsSchema } from "../schemas/commun.schema";

// Toutes ces routes passent par « authentifie » : req.utilisateur est toujours rempli
export const watchlistController = {
  async lister(req: Request, res: Response) {
    res.json(await watchlistService.lister(req.utilisateur!.id));
  },

  async ajouter(req: Request, res: Response) {
    const { oeuvreId } = oeuvreIdParamsSchema.parse(req.params);
    res.status(201).json(await watchlistService.ajouter(req.utilisateur!.id, oeuvreId));
  },

  async retirer(req: Request, res: Response) {
    const { oeuvreId } = oeuvreIdParamsSchema.parse(req.params);
    await watchlistService.retirer(req.utilisateur!.id, oeuvreId);
    res.status(204).send();
  },
};
