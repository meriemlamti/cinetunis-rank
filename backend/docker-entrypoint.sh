#!/bin/sh
# Démarrage du conteneur de l'API.
# « set -e » : si une étape échoue, le conteneur s'arrête (et Docker l'affiche dans les logs).
set -e

echo "1/3 Migrations de la base de données…"
npx prisma migrate deploy

echo "2/3 Données de départ (seulement si la base est vide)…"
SEED_SI_VIDE=true npx prisma db seed

echo "3/3 Démarrage de l'API sur le port ${PORT:-5000}…"
exec node dist/index.js
