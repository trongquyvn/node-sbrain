FROM node:18

RUN apt-get update && apt-get install -y poppler-utils

WORKDIR /app

COPY package*.json ./

RUN npm install --production

# Copy source code
COPY . .

# Expose port
EXPOSE 3000

# Start server
CMD ["node", "index.js"]
