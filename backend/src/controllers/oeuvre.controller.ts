import type { Request, Response } from "express";
import { oeuvreService } from "../services/oeuvre.service";
import { idParamsSchema } from "../schemas/commun.schema";
import { classementQuerySchema, listeQuerySchema, oeuvreInputSchema } from "../schemas/oeuvre.schema";

/**
 * Le contrôleur fait le lien entre HTTP et le service :
 * 1. il valide l'entrée (zod lance une erreur 400 si elle est invalide),
 * 2. il appelle le service,
 * 3. il renvoie le bon code HTTP.
 * Aucune requête à la base ici : elles sont toutes dans le service.
 */
export const oeuvreController = {
  async lister(req: Request, res: Response) {
    const filtres = listeQuerySchema.parse(req.query);
    res.json(await oeuvreService.lister(filtres));
  },

  async classement(req: Request, res: Response) {
    const filtres = classementQuerySchema.parse(req.query);
    res.json(await oeuvreService.classement(filtres));
  },

  async obtenir(req: Request, res: Response) {
    const { id } = idParamsSchema.parse(req.params);
    res.json(await oeuvreService.obtenir(id));
  },

  async creer(req: Request, res: Response) {
    const data = oeuvreInputSchema.parse(req.body);
    const oeuvre = await oeuvreService.creer(data);
    res.status(201).location(`/api/oeuvres/${oeuvre.id}`).json(oeuvre);
  },

  async modifier(req: Request, res: Response) {
    const { id } = idParamsSchema.parse(req.params);
    const data = oeuvreInputSchema.parse(req.body);
    res.json(await oeuvreService.modifier(id, data));
  },

  async supprimer(req: Request, res: Response) {
    const { id } = idParamsSchema.parse(req.params);
    await oeuvreService.supprimer(id);
    res.status(204).send();
  },
};
