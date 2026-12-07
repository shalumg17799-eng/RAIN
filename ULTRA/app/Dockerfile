# Ultra (ULTRA/app): the multi-tenant platform (RAIN plus every other client it hosts), built once
# and served by nginx, with RAIN's backend API (rain-api's /api/v4/ui2 + /api/v4/queries) proxied to
# the backend service (see nginx.conf). Unlike frontend/ultra-rain-v2's Dockerfile, this build does
# NOT set VITE_ULTRA_API_MODE / VITE_ULTRA_API_BASE: those env vars pick the API every OTHER client
# here (penfed, nfcu, ...) gets from core/api/index.ts's getApi() when its ClientManifest sets no
# `backend` — forcing http mode at build time would push all of them off their recorded/scripted
# data, not just RAIN. RAIN never reads that global API; it loads straight from the backend at boot
# (src/data/rain/_shared/backendData.ts's dataBase(), which already defaults to the same-origin
# /api/v4/ui2 this image's nginx proxies to, so no build-time override is needed here). Vite 8 needs
# Node 22.12 or later.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
