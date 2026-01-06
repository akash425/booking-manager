# Frontend Dockerfile
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code and config files
COPY public ./public
COPY src ./src
COPY tsconfig.json ./
COPY tailwind.config.js ./
COPY postcss.config.js ./

# Build argument to determine dev or prod mode
ARG BUILD_MODE=production

# For production: build and install serve
# For development: skip build
RUN if [ "$BUILD_MODE" = "production" ]; then \
      npm run build && \
      npm install -g serve; \
    fi

# Expose port
EXPOSE 3000

# Default to production (serve build)
# Override CMD in docker-compose for dev mode: command: npm start
CMD ["sh", "-c", "if [ -d build ]; then serve -s build -l 3000; else PORT=3000 npm start; fi"]

