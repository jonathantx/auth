# App SvelteKit (adapter-node) + better-sqlite3 (módulo nativo)
# Node 22 LTS fixado (ADR-001/ADR-002): evita quebra de build do better-sqlite3.
FROM node:22-slim AS build

# Toolchain para compilar better-sqlite3 (node-gyp)
RUN apt-get update && apt-get install -y --no-install-recommends \
	python3 build-essential \
	&& rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build && npm prune --omit=dev

# --- Runtime ---
FROM node:22-slim AS runtime

WORKDIR /app
ENV NODE_ENV=production

# Artefatos do build + deps de produção + script de migração
COPY --from=build /app/build ./build
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/scripts ./scripts

# Diretório de dados (montado como volume)
RUN mkdir -p /data
ENV DATABASE_PATH=/data/auth.sqlite
ENV PORT=3000
EXPOSE 3000

# Migração idempotente antes de servir
CMD ["sh", "-c", "npm run migrate && node build"]
