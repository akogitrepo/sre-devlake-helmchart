FROM node:22.14-alpine3.21

RUN apk update && apk upgrade openssl

# Create app directory
WORKDIR /usr/src/app

COPY . .

RUN npm install

EXPOSE 8080

CMD [ "node", "server.js" ]
