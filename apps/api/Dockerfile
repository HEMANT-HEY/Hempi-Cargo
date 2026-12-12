FROM node:20-alpine
WORKDIR /app

COPY packages/database ./packages/database
COPY apps/api/package.json ./apps/api/
RUN npm --prefix apps/api install --omit=dev
RUN npx prisma generate --schema=packages/database/prisma/schema.prisma

COPY apps/api ./apps/api
RUN npm --prefix apps/api run build

EXPOSE 4000
CMD ["npm", "--prefix", "apps/api", "run", "start"]
