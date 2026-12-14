# --- build : génère les fichiers statiques dans /app/dist
FROM node:26-alpine3.24 AS build

WORKDIR /app

COPY package.json yarn.lock ./
RUN npm install -g yarn && yarn install --frozen-lockfile

COPY . .
RUN yarn build

# --- run : nginx sert les fichiers et relaie /api vers l'API
FROM nginx:alpine

# L'image nginx remplace ${API_URL} dans les templates au démarrage
ENV API_URL=http://host.docker.internal:3001
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
