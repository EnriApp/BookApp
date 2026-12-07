
# Imagen oficial de Node.js
FROM node:24-bookworm-slim

# Directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias de producción
RUN npm ci --omit=dev

# Copiar el proyecto
COPY . .

# Crear directorio para la base de datos
RUN mkdir -p database

# Configurar el entorno
ENV NODE_ENV=production
ENV PORT=6070

# Puerto de la aplicación
EXPOSE 6070

# Iniciar BookApp
CMD ["npm", "start"]
