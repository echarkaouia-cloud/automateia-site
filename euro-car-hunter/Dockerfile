# Use Playwright's official image so Chromium and required deps are present.
FROM mcr.microsoft.com/playwright:v1.47.0-jammy

ENV NODE_ENV=production \
    PORT=8787 \
    HOST=0.0.0.0

WORKDIR /app

# Install deps first for better layer caching.
COPY package.json package-lock.json* ./
RUN npm install --omit=dev=false && npm cache clean --force

# Copy sources and build.
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Drop dev deps for runtime.
RUN npm prune --omit=dev

EXPOSE 8787

# Output dir for exported results.
RUN mkdir -p /app/output

CMD ["node", "dist/index.js"]
