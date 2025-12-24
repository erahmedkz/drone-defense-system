# ===========================================
# Drone Defense System - Production Dockerfile
# Multi-stage build for optimized image size
# ===========================================

# ------------------------------------------
# Stage 1: Build Frontend
# ------------------------------------------
FROM node:20-alpine AS frontend-builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev)
RUN npm ci

# Copy source files
COPY . .

# Build frontend
RUN npm run build

# ------------------------------------------
# Stage 2: Production Runtime
# ------------------------------------------
FROM node:20-alpine AS production

# Add labels for container metadata
LABEL maintainer="DDS Team"
LABEL description="Drone Defense System - Production Server"
LABEL version="2.1.0"

# Create non-root user for security
RUN addgroup -g 1001 -S dds && \
    adduser -S -D -H -u 1001 -G dds dds

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production && \
    npm cache clean --force

# Copy built frontend from builder stage
COPY --from=frontend-builder /app/dist ./dist

# Copy server files
COPY server ./server

# Create data directory with proper permissions
RUN mkdir -p /app/data && chown -R dds:dds /app

# Switch to non-root user
USER dds

# Expose port
EXPOSE 4000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:4000/health || exit 1

# Environment variables with defaults
ENV NODE_ENV=production
ENV PORT=4000

# Start the server
CMD ["node", "server/index.js"]
