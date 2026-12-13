FROM node:24-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN --mount=type=secret,id=npm_ca \
    if [ -f /run/secrets/npm_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/npm_ca; fi \
    && npm ci --no-audit --no-fund \
    && test -x node_modules/.bin/tsc

COPY . .

ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

ARG VITE_CLASSIC_HOME=false
ENV VITE_CLASSIC_HOME=$VITE_CLASSIC_HOME
RUN npm run build

FROM nginx:alpine

ARG VITE_API_URL
COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN origin="${VITE_API_URL:-http://javier-api:3002}" \
    && origin="${origin%/}" \
    && origin="${origin%/api}" \
    && sed -i "s|BACKEND_ORIGIN|${origin}|g" /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
