# backend/Dockerfile
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package.json ./

# Install production deps only
RUN npm install --omit=dev

# Copy source
COPY src/ ./src/

# Cloud Run listens on PORT env var (default 8080)
ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080

CMD ["node", "src/index.js"]
