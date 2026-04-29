# Use official Node.js LTS image
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy backend files
COPY backend/package*.json ./
COPY backend/ ./

# Install dependencies
RUN npm install --production

# Expose the port (match your Express server)
EXPOSE 3001

# Start the server
CMD ["node", "server.js"]
