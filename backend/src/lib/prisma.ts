import { PrismaClient } from "@prisma/client";

// Une seule instance de PrismaClient pour toute l'application.
export const prisma = new PrismaClient();
