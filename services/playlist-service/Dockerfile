FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY packages/contracts ./packages/contracts
COPY services/playlist-service ./services/playlist-service

RUN npm install
RUN npm run build --workspace=@sonora/contracts
RUN npm run build --workspace=@sonora/playlist-service

FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

RUN apk add --no-cache wget

COPY package.json ./
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY --from=builder /app/packages/contracts/dist ./packages/contracts/dist
COPY services/playlist-service/package.json ./services/playlist-service/package.json
COPY --from=builder /app/services/playlist-service/dist ./services/playlist-service/dist
COPY services/playlist-service/migrations ./services/playlist-service/migrations

RUN npm install --omit=dev --workspace=@sonora/contracts --workspace=@sonora/playlist-service

USER node

EXPOSE 4004

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --spider -q http://localhost:4004/health || exit 1

CMD ["node", "services/playlist-service/dist/index.js"]

