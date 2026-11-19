FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY packages/contracts ./packages/contracts
COPY services/social-service ./services/social-service

RUN npm install
RUN npm run build --workspace=@sonora/contracts
RUN npm run build --workspace=@sonora/social-service

FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

RUN apk add --no-cache wget

COPY package.json ./
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY --from=builder /app/packages/contracts/dist ./packages/contracts/dist
COPY services/social-service/package.json ./services/social-service/package.json
COPY --from=builder /app/services/social-service/dist ./services/social-service/dist
COPY services/social-service/migrations ./services/social-service/migrations

RUN npm install --omit=dev --workspace=@sonora/contracts --workspace=@sonora/social-service

USER node

EXPOSE 4007

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --spider -q http://localhost:4007/health || exit 1

CMD ["node", "services/social-service/dist/index.js"]

