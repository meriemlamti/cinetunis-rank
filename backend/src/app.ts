import cors from "cors";
import express from "express";
import { prisma } from "./lib/prisma";

export const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:4200" }));
app.use(express.json());

// Vérifie que l'API tourne et qu'elle atteint la base de données.
// Les routes CRUD (œuvres, personnes, avis…) arrivent dans les branches suivantes.
app.get("/api/health", async (_req, res) => {
  try {
    const [oeuvres, personnes, avis] = await Promise.all([
      prisma.oeuvre.count(),
      prisma.personne.count(),
      prisma.avis.count(),
    ]);
    res.json({ status: "ok", base: "connectée", oeuvres, personnes, avis });
  } catch {
    res.status(503).json({ status: "erreur", base: "injoignable" });
  }
});
