FROM node:20-alpine AS builder

WORKDIR /app

# Copy root workspace configurations
COPY package.json tsconfig.base.json ./
COPY packages/contracts ./packages/contracts
COPY services/api-gateway ./services/api-gateway

# Install dependencies and build
RUN npm install
RUN npm run build --workspace=@sonora/contracts
RUN npm run build --workspace=@sonora/api-gateway

FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

# Install curl for healthcheck
RUN apk add --no-cache curl

# Copy runtime files
COPY package.json ./
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY --from=builder /app/packages/contracts/dist ./packages/contracts/dist
COPY services/api-gateway/package.json ./services/api-gateway/package.json
COPY --from=builder /app/services/api-gateway/dist ./services/api-gateway/dist

# Install production dependencies only
RUN npm install --omit=dev --workspace=@sonora/contracts --workspace=@sonora/api-gateway

USER node

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1

CMD ["node", "services/api-gateway/dist/index.js"]

