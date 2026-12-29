FROM --platform=$BUILDPLATFORM node:22 AS build
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
RUN npm run build

FROM node:22
WORKDIR /app
RUN npm install -g serve && chown -R node:node /app
COPY --from=build --chown=node:node /app/dist ./dist
USER 1000:1000
EXPOSE 8080
CMD ["serve", "-s", "dist", "-l", "8080"]
