FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run typecheck
RUN npm test
RUN npm run build

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/dist/agente.mjs ./agente.mjs
USER node
CMD ["node", "agente.mjs"]