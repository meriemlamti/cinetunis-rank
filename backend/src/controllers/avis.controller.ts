import type { Request, Response } from "express";
import { avisService } from "../services/avis.service";
import { idParamsSchema } from "../schemas/commun.schema";
import { avisInputSchema, listeAvisQuerySchema } from "../schemas/avis.schema";

export const avisController = {
  /** GET /api/oeuvres/:id/avis (ici :id est l'id de l'ŒUVRE) */
  async listerParOeuvre(req: Request, res: Response) {
    const { id: oeuvreId } = idParamsSchema.parse(req.params);
    const filtres = listeAvisQuerySchema.parse(req.query);
    res.json(await avisService.listerParOeuvre(oeuvreId, filtres));
  },

  /** POST /api/oeuvres/:id/avis : l'auteur vient du token, pas du corps de la requête */
  async creer(req: Request, res: Response) {
    const { id: oeuvreId } = idParamsSchema.parse(req.params);
    const data = avisInputSchema.parse(req.body);
    const avis = await avisService.creer(oeuvreId, req.utilisateur!.id, data);
    res.status(201).location(`/api/avis/${avis.id}`).json(avis);
  },

  async obtenir(req: Request, res: Response) {
    const { id } = idParamsSchema.parse(req.params);
    res.json(await avisService.obtenir(id));
  },

  async modifier(req: Request, res: Response) {
    const { id } = idParamsSchema.parse(req.params);
    const data = avisInputSchema.parse(req.body);
    res.json(await avisService.modifier(id, req.utilisateur!, data));
  },

  async supprimer(req: Request, res: Response) {
    const { id } = idParamsSchema.parse(req.params);
    await avisService.supprimer(id, req.utilisateur!);
    res.status(204).send();
  },
};
