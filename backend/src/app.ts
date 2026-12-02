import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { prisma } from "./lib/prisma";
import { swaggerSpec } from "./docs/swagger";
import { oeuvreRoutes } from "./routes/oeuvre.routes";
import { personneRoutes } from "./routes/personne.routes";
import { authRoutes } from "./routes/auth.routes";
import { avisRoutes } from "./routes/avis.routes";
import { watchlistRoutes } from "./routes/watchlist.routes";
import { gestionErreurs, routeIntrouvable } from "./middlewares/erreurs";

export const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:4200" }));
app.use(express.json());

// ---------- Documentation ----------
app.get("/api-docs.json", (_req, res) => res.json(swaggerSpec));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: "CinéTunis Rank – API" }));

// ---------- Routes ----------
/**
 * @openapi
 * /api/health:
 *   get:
 *     tags: [Santé]
 *     summary: État de l'API
 *     description: Vérifie que l'API tourne et qu'elle atteint la base de données.
 *     responses:
 *       200:
 *         description: API et base disponibles
 *         content:
 *           application/json:
 *             example: { status: ok, base: connectée, oeuvres: 22, personnes: 29, avis: 117 }
 *       503:
 *         description: Base de données injoignable
 */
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

app.use("/api/auth", authRoutes);
app.use("/api/oeuvres", oeuvreRoutes);
app.use("/api/personnes", personneRoutes);
app.use("/api/avis", avisRoutes);
app.use("/api/watchlist", watchlistRoutes);

// ---------- Erreurs (toujours en dernier) ----------
app.use(routeIntrouvable);
app.use(gestionErreurs);
