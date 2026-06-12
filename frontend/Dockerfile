# Stage 1: Build static assets
FROM node:24-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

# Stage 2: Serve static files with Nginx
FROM nginx:stable-alpine

COPY --from=builder /app/dist /usr/share/nginx/html

# Copy optional nginx configuration if needed, or expose port 80 directly
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
