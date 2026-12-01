# ---------- Stage 1: dependencies ----------
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
# package-lock.json commit kar do, phir yahan `npm ci` use karna better hai
RUN npm install

# ---------- Stage 2: test ----------
# Jenkins isse chalata hai: docker build --target test .
# Test fail hua to build yahin ruk jayega
FROM deps AS test
COPY . .
RUN npm test

# ---------- Stage 3: build ----------
FROM deps AS builder
COPY . .
RUN npm run build

# ---------- Stage 4: final (chhota) image ----------
FROM node:20-alpine AS runner
WORKDIR /app

ARG APP_VERSION=dev
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    APP_VERSION=${APP_VERSION}

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "server.js"]
