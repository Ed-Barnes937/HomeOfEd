# boing - production image, stateless (ADR 0008). Build context is the repo root:
#   docker build -f apps/boing/Dockerfile .

FROM node:22-slim AS base
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate

# ── stage 1: prune the monorepo to boing's subtree ────────────────────────
FROM base AS pruner
WORKDIR /app
COPY . .
RUN pnpm dlx turbo@2.10.2 prune boing --docker

# ── stage 2: full install + build (dev deps allowed here only) ──────────────
FROM base AS builder
WORKDIR /app
COPY --from=pruner /app/out/json/ .
RUN pnpm install --frozen-lockfile
COPY --from=pruner /app/out/full/ .
RUN pnpm exec turbo build --filter=boing

# ── stage 3: production node_modules only ───────────────────────────────────
# Filtered to the app + its runtime workspace deps: dev-only workspace packages
# (test-kit, config) are skipped, so none of THEIR deps (playwright, vite,
# eslint, …) land here; --prod drops dev deps everywhere else.
FROM base AS prod-deps
WORKDIR /app
COPY --from=pruner /app/out/json/ .
RUN pnpm install --frozen-lockfile --prod \
  --filter=boing --filter=@hoe/backend-kit --filter=@hoe/logger \
  --filter=@hoe/accounts --filter=@hoe/deploy-guard

# ── stage 4: runtime — prod deps + package source + the built SPA ───────────
FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=prod-deps /app ./
# Runtime package source (TS source exports). Only the app's runtime deps —
# @hoe/config and @hoe/test-kit are dev-only and must NOT appear here.
COPY --from=pruner /app/out/full/packages/backend-kit ./packages/backend-kit
COPY --from=pruner /app/out/full/packages/logger ./packages/logger
COPY --from=pruner /app/out/full/packages/accounts ./packages/accounts
COPY --from=pruner /app/out/full/packages/deploy-guard ./packages/deploy-guard
# The app: server source (runs natively) + the built SPA bundle.
COPY --from=pruner /app/out/full/apps/boing/src ./apps/boing/src
COPY --from=builder /app/apps/boing/dist ./apps/boing/dist
# The app's own test sources aren't runtime code. typescript is a lockfile
# stowaway (@trpc/server declares it as a types-only peer). The dev-only
# workspace stubs (test-kit/config package.json) go too, and so does
# @hoe/accounts' committed test keypair, which nothing at runtime imports.
RUN rm -rf apps/boing/src/testing \
  packages/test-kit packages/config packages/accounts/src/testing \
  node_modules/.pnpm/typescript@*
USER node
EXPOSE 8080
WORKDIR /app/apps/boing
CMD ["node", "src/server/main.ts"]
