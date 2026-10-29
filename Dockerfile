FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG PUBLIC_SITE_URL=https://matta.dev
ENV PUBLIC_SITE_URL=$PUBLIC_SITE_URL
RUN npm run build

FROM node:26-alpine AS signaling
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules/ws ./node_modules/ws
COPY signaling ./signaling
USER node
CMD ["node", "signaling/server.mjs"]

FROM node:26-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY --from=build /app/interviews ./interviews
EXPOSE 3000
USER node
CMD ["node", "server.js"]

