FROM node:22-alpine

# Definimos el directorio de trabajo
WORKDIR /app

# Copiamos solo los archivos de dependencias primero 
# Esto permite que Docker cachee las capas y acelere el build si no hay cambios en package.json
COPY package*.json ./

# Instalamos todas las dependencias
RUN npm install

# Exponemos el puerto de la aplicación
EXPOSE 3000

# El código se montará vía volumen en docker-compose para la detección de cambios en tiempo real,
# pero en desarrollo ejecutamos "next dev" (definido en "npm run dev") que ya incluye Fast Refresh.
CMD ["npm", "run", "dev"]