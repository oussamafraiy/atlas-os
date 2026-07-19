# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# Stage 1 — Dependencies
# Install only production dependencies for the standalone server.
# ---------------------------------------------------------------------------
FROM node:20-alpine AS deps
WORKDIR /app

# Optional: `.npmrc` in this repo sets a custom global prefix; copy it so
# `npm ci` behaves identically to local dev. Remove if not needed.
COPY package.json package-lock.json* .npmrc* ./

RUN npm ci --omit=dev || npm install --omit=dev

# ---------------------------------------------------------------------------
# Stage 2 — Build
# ---------------------------------------------------------------------------
FROM node:20-alpine AS builder
WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1
# Public placeholders so the build does not fail on missing env.
# Override at runtime / via compose with real values.
ENV NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=public-anon-key-placeholder
ENV NEXT_PUBLIC_SITE_URL=http://localhost:3000

COPY package.json package-lock.json* .npmrc* ./
RUN npm ci

COPY . .
RUN npm run build

# ---------------------------------------------------------------------------
# Stage 3 — Runner (standalone)
# Next.js emits a minimal server bundle to .next/standalone.
# ---------------------------------------------------------------------------
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Run as non-root for least privilege.
RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

# Standalone server + static assets + required public files.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs
EXPOSE 3000

# `standalone` server auto-detects the build; default CMD works.
CMD ["node", "server.js"]
