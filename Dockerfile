FROM node:20-alpine

WORKDIR /app

# Install psql client for migrations
RUN apk add --no-cache postgresql-client

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy app files
COPY . .

# Build Next.js app
RUN npm run build

# Copy migration script and make executable
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# Expose port
EXPOSE 3002

# Set entrypoint to run migrations then start app
ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["sh", "-c", "npm run start"]
