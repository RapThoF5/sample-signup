# Stage 1: Build static React bundle with Node 24
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# Stage 2: Minimal rootless NGINX runtime on port 3000
FROM nginxinc/nginx-unprivileged:alpine-slim
ENV NGINX_PORT=3000 \
    BACKEND_URL=http://backend:8000 \
    NGINX_ENVSUBST_FILTER="^(NGINX_PORT|BACKEND_URL)$"

COPY --chown=101:101 nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build --chown=101:101 /app/dist /usr/share/nginx/html

USER 101
EXPOSE 3000
