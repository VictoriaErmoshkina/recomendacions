FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
# Railway передаёт порт в $PORT; локально по умолчанию 8080
ENV PORT=8080
COPY docker/default.conf.template /etc/nginx/templates/default.conf.template
COPY docker/40-config-js.sh /docker-entrypoint.d/40-config-js.sh
COPY --from=build /app/dist/ /usr/share/nginx/html/
RUN chmod +x /docker-entrypoint.d/40-config-js.sh
EXPOSE 8080
