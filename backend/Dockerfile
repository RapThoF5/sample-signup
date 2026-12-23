# Stage 1: Install production-only dependencies
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force

# Stage 2: Minimal rootless runtime image
FROM node:24-alpine AS runner
ENV NODE_ENV=production \
    PORT=8000
WORKDIR /app

COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src

# Run rootless as built-in unprivileged 'node' user (UID 1000)
USER 1000:1000
EXPOSE 8000

CMD ["npm", "start"]
