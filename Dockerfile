FROM node:20-alpine AS build

WORKDIR /app
COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/
RUN npm install

COPY . .
RUN npm run build

FROM node:20-alpine AS production

WORKDIR /app
COPY package*.json ./
COPY server/package*.json ./server/
RUN npm install --omit=dev --workspace=server

COPY --from=build /app/client/dist ./client/dist
COPY --from=build /app/server ./server

ENV NODE_ENV=production
ENV PORT=4000
EXPOSE 4000

CMD ["node", "server/src/app.js"]
