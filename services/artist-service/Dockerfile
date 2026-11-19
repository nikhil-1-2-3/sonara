FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY packages/contracts ./packages/contracts
COPY services/artist-service ./services/artist-service

RUN npm install
RUN npm run build --workspace=@sonora/contracts
RUN npm run build --workspace=@sonora/artist-service

FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

RUN apk add --no-cache wget

COPY package.json ./
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY --from=builder /app/packages/contracts/dist ./packages/contracts/dist
COPY services/artist-service/package.json ./services/artist-service/package.json
COPY --from=builder /app/services/artist-service/dist ./services/artist-service/dist
COPY services/artist-service/migrations ./services/artist-service/migrations

RUN npm install --omit=dev --workspace=@sonora/contracts --workspace=@sonora/artist-service

USER node

EXPOSE 4008

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --spider -q http://localhost:4008/health || exit 1

CMD ["node", "services/artist-service/dist/index.js"]

