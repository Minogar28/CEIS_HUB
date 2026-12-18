FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY scripts ./scripts
COPY src ./src
# El volumen de archivos hereda este dueño la primera vez
RUN mkdir storage && chown node:node storage
USER node
EXPOSE 8090
CMD ["node", "src/index.js"]
