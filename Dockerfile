# Stage 1: Build React App
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install --legacy-peer-deps

COPY . .

# VITE_API_URL is deliberately left unset: src/config/api.ts defaults to
# same-origin ('') and this container's own nginx proxies /api/ to
# z_building_backend, so the browser never makes a cross-origin API call.
RUN npm run build

# Stage 2: Serve with Nginx
# Unprivileged nginx (runs as user "nginx", uid 101): a code-execution bug
# cannot install packages or modify the image.
FROM nginxinc/nginx-unprivileged:1.28-alpine

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
