FROM node:14-alpine

RUN apk update && apk upgrade openssl

# Create app directory
WORKDIR /usr/src/app

COPY . .

RUN npm install

EXPOSE 8080

CMD [ "node", "server.js" ]
