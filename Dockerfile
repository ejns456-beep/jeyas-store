FROM node:22-alpine AS base

# Install build dependencies for better-sqlite3 native bindings
RUN apk add --no-cache python3 make g++ libc6-compat

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy application source
COPY . .

# Ensure prisma directory exists for SQLite database
RUN mkdir -p /app/prisma /app/public/uploads

# Build Next.js application
RUN npm run build

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["npm", "run", "start"]
