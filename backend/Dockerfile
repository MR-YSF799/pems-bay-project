# Image de base : Node.js 20 version légère Alpine
FROM node:20-alpine

# Répertoire de travail dans le container
WORKDIR /app

# Copier package.json en premier (optimisation cache Docker)
COPY package*.json ./

# Installer les dépendances
RUN npm install

# Copier le reste du code
COPY . .

# Port exposé
EXPOSE 3000

# Démarrage du serveur
CMD ["node", "server.js"]
