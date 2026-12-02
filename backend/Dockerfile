# ===== Image de l'API CinéTunis Rank (Node.js + Express + Prisma) =====

# ---------- Étape 1 : compilation ----------
FROM node:24-alpine AS build
WORKDIR /app

# OpenSSL est nécessaire au moteur de Prisma sur Alpine
RUN apk add --no-cache openssl

# On copie d'abord les fichiers de dépendances : tant qu'ils ne changent pas,
# Docker réutilise le cache et ne refait pas « npm ci » à chaque build.
COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY prisma ./prisma
COPY src ./src

# Génère le client Prisma (pour Alpine) puis compile le TypeScript dans dist/
RUN npx prisma generate && npm run build

# ---------- Étape 2 : exécution ----------
FROM node:24-alpine
WORKDIR /app
RUN apk add --no-cache openssl
ENV NODE_ENV=production
# Pas de messages « mise à jour disponible » dans les logs du conteneur
ENV PRISMA_HIDE_UPDATE_MESSAGE=true NPM_CONFIG_UPDATE_NOTIFIER=false

# node_modules complet : la CLI Prisma (migrations) et tsx (seed) sont des dépendances de développement
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
COPY prisma ./prisma
COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

# L'image ne tourne pas en root
USER node

EXPOSE 5000
# Au démarrage : migrations, données de départ (si la base est vide), puis l'API
ENTRYPOINT ["./docker-entrypoint.sh"]
