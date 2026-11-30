-- CreateEnum
CREATE TYPE "TypeOeuvre" AS ENUM ('FILM', 'SERIE');

-- CreateEnum
CREATE TYPE "Genre" AS ENUM ('DRAME', 'COMEDIE', 'HISTORIQUE', 'DOCUMENTAIRE', 'THRILLER', 'ROMANCE', 'AUTRE');

-- CreateEnum
CREATE TYPE "RolePersonne" AS ENUM ('REALISATEUR', 'ACTEUR', 'LES_DEUX');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateTable
CREATE TABLE "Oeuvre" (
    "id" SERIAL NOT NULL,
    "titre" VARCHAR(150) NOT NULL,
    "titreOriginal" VARCHAR(150),
    "type" "TypeOeuvre" NOT NULL,
    "annee" INTEGER NOT NULL,
    "genre" "Genre" NOT NULL,
    "synopsis" VARCHAR(2000) NOT NULL,
    "dureeMinutes" INTEGER,
    "nbEpisodes" INTEGER,
    "afficheUrl" TEXT,
    "imageFondUrl" TEXT,
    "realisateurId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Oeuvre_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Personne" (
    "id" SERIAL NOT NULL,
    "nom" VARCHAR(80) NOT NULL,
    "prenom" VARCHAR(80) NOT NULL,
    "role" "RolePersonne" NOT NULL,
    "dateNaissance" DATE,
    "biographie" VARCHAR(2000),
    "photoUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Personne_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OeuvreActeur" (
    "oeuvreId" INTEGER NOT NULL,
    "personneId" INTEGER NOT NULL,
    "personnage" VARCHAR(100),

    CONSTRAINT "OeuvreActeur_pkey" PRIMARY KEY ("oeuvreId","personneId")
);

-- CreateTable
CREATE TABLE "Utilisateur" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "pseudo" VARCHAR(30) NOT NULL,
    "motDePasse" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Avis" (
    "id" SERIAL NOT NULL,
    "note" INTEGER NOT NULL,
    "commentaire" VARCHAR(500) NOT NULL,
    "dateCreation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "utilisateurId" INTEGER NOT NULL,
    "oeuvreId" INTEGER NOT NULL,

    CONSTRAINT "Avis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Watchlist" (
    "utilisateurId" INTEGER NOT NULL,
    "oeuvreId" INTEGER NOT NULL,
    "dateAjout" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Watchlist_pkey" PRIMARY KEY ("utilisateurId","oeuvreId")
);

-- CreateIndex
CREATE INDEX "Oeuvre_type_idx" ON "Oeuvre"("type");

-- CreateIndex
CREATE INDEX "Oeuvre_genre_idx" ON "Oeuvre"("genre");

-- CreateIndex
CREATE INDEX "Oeuvre_annee_idx" ON "Oeuvre"("annee");

-- CreateIndex
CREATE UNIQUE INDEX "Utilisateur_email_key" ON "Utilisateur"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Utilisateur_pseudo_key" ON "Utilisateur"("pseudo");

-- CreateIndex
CREATE INDEX "Avis_oeuvreId_idx" ON "Avis"("oeuvreId");

-- CreateIndex
CREATE UNIQUE INDEX "Avis_utilisateurId_oeuvreId_key" ON "Avis"("utilisateurId", "oeuvreId");

-- AddForeignKey
ALTER TABLE "Oeuvre" ADD CONSTRAINT "Oeuvre_realisateurId_fkey" FOREIGN KEY ("realisateurId") REFERENCES "Personne"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OeuvreActeur" ADD CONSTRAINT "OeuvreActeur_oeuvreId_fkey" FOREIGN KEY ("oeuvreId") REFERENCES "Oeuvre"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OeuvreActeur" ADD CONSTRAINT "OeuvreActeur_personneId_fkey" FOREIGN KEY ("personneId") REFERENCES "Personne"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Avis" ADD CONSTRAINT "Avis_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "Utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Avis" ADD CONSTRAINT "Avis_oeuvreId_fkey" FOREIGN KEY ("oeuvreId") REFERENCES "Oeuvre"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Watchlist" ADD CONSTRAINT "Watchlist_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "Utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Watchlist" ADD CONSTRAINT "Watchlist_oeuvreId_fkey" FOREIGN KEY ("oeuvreId") REFERENCES "Oeuvre"("id") ON DELETE CASCADE ON UPDATE CASCADE;
