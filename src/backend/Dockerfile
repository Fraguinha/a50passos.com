FROM node:22 AS build

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .
RUN npm run build

FROM node:22-slim AS run

WORKDIR /app

ENV MALLOC_ARENA_MAX=2

COPY --from=build /app/package.json /app/package-lock.json* ./
RUN npm ci --omit=dev && chown -R node:node /app
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/scripts ./scripts

USER 1000:1000

EXPOSE 8080

CMD ["sh", "-c", "node scripts/database.js && exec node dist/server.js"]
