FROM node:20-alpine AS builder

WORKDIR /app

# Copy root manifest and config
COPY package*.json tsconfig.json ./
RUN npm install

# Copy entire source (required for shared/ui and standalone/ui)
COPY . .

# Build the standalone UI (output goes to standalone/ui/dist based on package.json/vite.config)
RUN npm run build

FROM nginx:alpine
COPY standalone/docker/nginx.conf /etc/nginx/conf.d/default.conf

# Vite build for socialhub puts the output in standalone/ui/dist
COPY --from=builder /app/standalone/ui/dist /usr/share/nginx/html

EXPOSE 80
