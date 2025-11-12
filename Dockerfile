## Step 1: Base Image
FROM node:22-alpine

#Set working directory
WORKDIR /app

# Copy package file and install dependencies 
COPY package*.json ./

# Copy prisma schema and generate client
COPY prisma ./prisma
RUN npx prisma generate

# Copy application source code
COPY . .

#Expose Port
EXPOSE 3000

# Run App
CMD ["node",  "./src/server.js"]
