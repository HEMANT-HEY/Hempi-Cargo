FROM node:20-alpine
WORKDIR /app

COPY apps/web/package.json ./apps/web/
RUN npm --prefix apps/web install

COPY apps/web ./apps/web
RUN npm --prefix apps/web run build

EXPOSE 3000
CMD ["npm", "--prefix", "apps/web", "run", "start"]
