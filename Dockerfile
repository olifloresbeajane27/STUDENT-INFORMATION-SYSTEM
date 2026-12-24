# Stage 1: Build the Vite + React application
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies using the lockfile for reproducible builds
COPY package.json package-lock.json ./
RUN npm ci

# Copy application source and build production bundle to /app/dist
COPY . .
RUN npm run build

# Stage 2: Serve static files with Nginx on port 80
FROM nginx:alpine AS runner

# Apply project Nginx configuration (SPA fallback, gzip, asset caching)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from the builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
