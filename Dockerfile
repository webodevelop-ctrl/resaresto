# Production image, used by the local staging.
FROM node:24-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# The build needs no database and no secret.
FROM deps AS build
COPY . .
RUN npm run build

FROM base AS prod-deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM base AS runner
ENV NODE_ENV=production
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/.next ./.next
COPY --from=build /app/public ./public
COPY package.json next.config.ts ./
# For the migrations run by a human (node scripts/migrate.ts) and for the start
# of the AWS service (node scripts/start.ts: migrations, then demo data if the
# database is empty).
COPY scripts/migrate.ts scripts/migrations.ts scripts/start.ts scripts/startup.ts scripts/demo-data.ts ./scripts/
COPY migrations ./migrations
COPY lib/db.ts ./lib/
COPY lib/reservations/dates.ts ./lib/reservations/
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node_modules/.bin/next", "start"]
