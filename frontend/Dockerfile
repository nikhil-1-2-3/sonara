FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY packages/contracts ./packages/contracts
COPY frontend ./frontend

RUN npm install
RUN npm run build --workspace=@sonora/contracts
RUN npm run build --workspace=@sonora/frontend

FROM nginx:1.27-alpine AS runner

COPY --from=builder /app/frontend/dist /usr/share/nginx/html
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

