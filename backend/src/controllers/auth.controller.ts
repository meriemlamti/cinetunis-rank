import type { Request, Response } from "express";
import { authService } from "../services/auth.service";
import { connexionSchema, inscriptionSchema } from "../schemas/auth.schema";

export const authController = {
  async inscrire(req: Request, res: Response) {
    const data = inscriptionSchema.parse(req.body);
    res.status(201).json(await authService.inscrire(data));
  },

  async connecter(req: Request, res: Response) {
    const data = connexionSchema.parse(req.body);
    res.json(await authService.connecter(data));
  },

  // req.utilisateur est rempli par le middleware « authentifie »
  async profil(req: Request, res: Response) {
    res.json(await authService.profil(req.utilisateur!.id));
  },
};
