# ===== Image du frontend Angular : build multi-stage (Node puis Nginx) =====

# ---------- Étape 1 : Node compile l'application Angular ----------
FROM node:24-alpine AS build
WORKDIR /app

# Dépendances d'abord, pour profiter du cache de Docker
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Build de production : fichiers optimisés dans dist/cinetunis-front/browser
RUN npm run build

# ---------- Étape 2 : Nginx sert les fichiers compilés ----------
# L'image finale ne contient ni Node, ni node_modules, ni le code source : seulement le site (quelques Mo).
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/cinetunis-front/browser /usr/share/nginx/html

EXPOSE 80
