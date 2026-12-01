import type { Request, Response } from "express";
import { personneService } from "../services/personne.service";
import { idParamsSchema } from "../schemas/commun.schema";
import { listePersonnesQuerySchema, personneInputSchema } from "../schemas/personne.schema";

/** Même principe que oeuvre.controller : valider, appeler le service, répondre. */
export const personneController = {
  async lister(req: Request, res: Response) {
    const filtres = listePersonnesQuerySchema.parse(req.query);
    res.json(await personneService.lister(filtres));
  },

  async obtenir(req: Request, res: Response) {
    const { id } = idParamsSchema.parse(req.params);
    res.json(await personneService.obtenir(id));
  },

  async creer(req: Request, res: Response) {
    const data = personneInputSchema.parse(req.body);
    const personne = await personneService.creer(data);
    res.status(201).location(`/api/personnes/${personne.id}`).json(personne);
  },

  async modifier(req: Request, res: Response) {
    const { id } = idParamsSchema.parse(req.params);
    const data = personneInputSchema.parse(req.body);
    res.json(await personneService.modifier(id, data));
  },

  async supprimer(req: Request, res: Response) {
    const { id } = idParamsSchema.parse(req.params);
    await personneService.supprimer(id);
    res.status(204).send();
  },
};
