FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY packages/contracts ./packages/contracts
COPY services/together-service ./services/together-service

RUN npm install
RUN npm run build --workspace=@sonora/contracts
RUN npm run build --workspace=@sonora/together-service

FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

RUN apk add --no-cache wget

COPY package.json ./
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY --from=builder /app/packages/contracts/dist ./packages/contracts/dist
COPY services/together-service/package.json ./services/together-service/package.json
COPY --from=builder /app/services/together-service/dist ./services/together-service/dist
COPY services/together-service/migrations ./services/together-service/migrations

RUN npm install --omit=dev --workspace=@sonora/contracts --workspace=@sonora/together-service

USER node

EXPOSE 4006

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --spider -q http://localhost:4006/health || exit 1

CMD ["node", "services/together-service/dist/index.js"]

