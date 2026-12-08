# syntax=docker/dockerfile:1

FROM oven/bun:1 AS build
WORKDIR /app

COPY package.json bun.lock ./
# Playwright browsers aren't needed to build the static site.
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
RUN --mount=type=cache,target=/root/.bun/install/cache \
  bun install --frozen-lockfile

COPY . .
RUN bun run build

FROM oven/bun:1
WORKDIR /app

# Production deps only (serve), pinned by the lockfile, so `bunx` never hits the network.
COPY package.json bun.lock ./
RUN --mount=type=cache,target=/root/.bun/install/cache \
  bun install --production --frozen-lockfile --ignore-scripts

COPY --from=build /app/build ./build

EXPOSE 3000
CMD ["bunx", "serve", "-s", "build"]
