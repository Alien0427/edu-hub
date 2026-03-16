FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm install

# Bundle app source
COPY . .

# Expose port (must match Render/Heroku defaults or your PORT env)
EXPOSE 5000

# Start server
CMD [ "npm", "start" ]
