# Backend Dockerfile

# ── Build stage ──────────────────────────────────────────────────────────────
FROM node:latest AS builder

WORKDIR /app

COPY package*.json ./
COPY .npmrc ./
COPY tsconfig*.json ./
COPY nest-cli.json ./
COPY prisma ./prisma/

# Install all deps (including devDependencies needed for build)
RUN npm ci

COPY src ./src

# Generate Prisma Client (dummy URL — real URL is provided at runtime)
ENV DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy"
RUN npx prisma generate --config prisma/prisma.config.ts

RUN npm run build

# Compile seed script
RUN npx tsc prisma/seed.ts --esModuleInterop --module esnext --target esnext --moduleResolution node

# ── Production stage ──────────────────────────────────────────────────────────
FROM node:latest

WORKDIR /app

COPY package*.json ./
COPY .npmrc ./

# Install production deps only
RUN npm ci --omit=dev

# Copy compiled app
COPY --from=builder /app/dist ./dist

# Copy Prisma schema, config, and generated client
COPY --from=builder /app/prisma ./prisma

EXPOSE 3001

# Run migrations then start the server
CMD ["sh", "-c", "npx prisma migrate deploy --config prisma/prisma.config.ts && node dist/src/main.js"]
