FROM node:26-alpine3.24

WORKDIR /app

COPY package.json yarn.lock ./
RUN npm install -g yarn
RUN yarn

COPY tsconfig.json ./
COPY src ./src

EXPOSE 3000

CMD ["yarn", "dev"]