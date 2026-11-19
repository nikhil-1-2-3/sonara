FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY packages/contracts ./packages/contracts
COPY services/streaming-service ./services/streaming-service

RUN npm install
RUN npm run build --workspace=@sonora/contracts
RUN npm run build --workspace=@sonora/streaming-service

FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

RUN apk add --no-cache wget

COPY package.json ./
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY --from=builder /app/packages/contracts/dist ./packages/contracts/dist
COPY services/streaming-service/package.json ./services/streaming-service/package.json
COPY --from=builder /app/services/streaming-service/dist ./services/streaming-service/dist

RUN npm install --omit=dev --workspace=@sonora/contracts --workspace=@sonora/streaming-service

USER node

EXPOSE 4005

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --spider -q http://localhost:4005/health || exit 1

CMD ["node", "services/streaming-service/dist/index.js"]

