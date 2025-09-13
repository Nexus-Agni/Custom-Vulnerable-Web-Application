# Docker Setup Guide - Vulnerable MERN Stack Application

This guide provides instructions for setting up the vulnerable MERN stack application using Docker for safe, isolated testing.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Manual Setup](#manual-setup)
4. [Environment Configuration](#environment-configuration)
5. [Database Management](#database-management)
6. [Security Considerations](#security-considerations)
7. [Troubleshooting](#troubleshooting)
8. [Cleanup](#cleanup)

## Prerequisites

- Docker Desktop (Windows/Mac) or Docker Engine (Linux)
- Docker Compose
- Git
- At least 4GB RAM available for containers

### Install Docker

**Windows/Mac:**
1. Download Docker Desktop from [docker.com](https://www.docker.com/products/docker-desktop)
2. Install and start Docker Desktop

**Linux (Ubuntu/Debian):**
```bash
# Update package index
sudo apt-get update

# Install Docker
sudo apt-get install docker.io docker-compose

# Start Docker service
sudo systemctl start docker
sudo systemctl enable docker

# Add user to docker group
sudo usermod -aG docker $USER
```

## Quick Start

### 1. Clone and Setup
```bash
# Clone the repository
git clone <repository-url>
cd vulnerable-mern-app

# Copy environment file
cp server/env.example server/.env
```

### 2. Start with Docker Compose
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Check status
docker-compose ps
```

### 3. Access the Application
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Database Admin:** http://localhost:8080 (Adminer)
- **MongoDB:** localhost:27017

### 4. Default Credentials
- **Admin:** username: `admin`, password: `admin123`
- **User:** username: `user`, password: `password123`

## Manual Setup

### 1. Build Images
```bash
# Build backend image
docker build -t vulnerable-backend ./server

# Build frontend image
docker build -t vulnerable-frontend ./client
```

### 2. Create Network
```bash
docker network create vulnerable_network
```

### 3. Start MongoDB
```bash
docker run -d \
  --name vulnerable_mongodb \
  --network vulnerable_network \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password123 \
  -e MONGO_INITDB_DATABASE=vulnerable_app \
  -v mongodb_data:/data/db \
  -v ./docker/mongo-init.js:/docker-entrypoint-initdb.d/mongo-init.js:ro \
  mongo:5.0
```

### 4. Start Backend
```bash
docker run -d \
  --name vulnerable_backend \
  --network vulnerable_network \
  -p 5000:5000 \
  -e MONGODB_URI=mongodb://vulnerable_mongodb:27017/vulnerable_app \
  -e JWT_SECRET=weaksecret123 \
  -e SESSION_SECRET=sessionsecret456 \
  -e PORT=5000 \
  -e NODE_ENV=development \
  -v ./server:/app \
  -v /app/node_modules \
  -v ./uploads:/app/uploads \
  vulnerable-backend
```

### 5. Start Frontend
```bash
docker run -d \
  --name vulnerable_frontend \
  --network vulnerable_network \
  -p 3000:3000 \
  -e REACT_APP_API_URL=http://localhost:5000 \
  -v ./client:/app \
  -v /app/node_modules \
  vulnerable-frontend
```

## Environment Configuration

### Backend Environment (.env)
```bash
# Database
MONGODB_URI=mongodb://vulnerable_mongodb:27017/vulnerable_app

# Security (intentionally weak for demonstration)
JWT_SECRET=weaksecret123
SESSION_SECRET=sessionsecret456

# Server
PORT=5000
NODE_ENV=development

# File Upload
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760

# Security Settings (intentionally disabled)
CORS_ORIGIN=*
RATE_LIMIT_DISABLED=true
HELMET_DISABLED=true
```

### Frontend Environment
```bash
# API Configuration
REACT_APP_API_URL=http://localhost:5000
REACT_APP_ENVIRONMENT=development
```

## Database Management

### Access MongoDB
```bash
# Connect to MongoDB container
docker exec -it vulnerable_mongodb mongosh

# Or use MongoDB client
docker exec -it vulnerable_mongodb mongosh vulnerable_app
```

### Database Commands
```javascript
// List databases
show dbs

// Use vulnerable_app database
use vulnerable_app

// List collections
show collections

// View users
db.users.find()

// View posts
db.posts.find()

// View comments
db.comments.find()
```

### Reset Database
```bash
# Stop and remove containers
docker-compose down

# Remove volumes (this will delete all data)
docker-compose down -v

# Restart with fresh data
docker-compose up -d
```

### Backup Database
```bash
# Create backup
docker exec vulnerable_mongodb mongodump --db vulnerable_app --out /backup

# Copy backup to host
docker cp vulnerable_mongodb:/backup ./backup
```

### Restore Database
```bash
# Copy backup to container
docker cp ./backup vulnerable_mongodb:/restore

# Restore database
docker exec vulnerable_mongodb mongorestore --db vulnerable_app /restore/vulnerable_app
```

## Security Considerations

### Network Isolation
The application runs in an isolated Docker network (`vulnerable_network`) with no external access except for specified ports.

### Container Security
- Containers run with minimal privileges
- No root access inside containers
- Read-only filesystems where possible
- Resource limits applied

### Data Persistence
- MongoDB data persists in Docker volumes
- Uploaded files stored in host directory
- Regular backups recommended

### Monitoring
```bash
# Monitor container resources
docker stats

# View container logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb

# Check container health
docker-compose ps
```

## Troubleshooting

### Common Issues

**1. Port Already in Use**
```bash
# Check what's using the port
netstat -tulpn | grep :3000
netstat -tulpn | grep :5000

# Kill process or change ports in docker-compose.yml
```

**2. MongoDB Connection Failed**
```bash
# Check MongoDB container status
docker-compose ps mongodb

# View MongoDB logs
docker-compose logs mongodb

# Restart MongoDB
docker-compose restart mongodb
```

**3. Frontend Build Failed**
```bash
# Check Node.js version compatibility
docker-compose logs frontend

# Rebuild frontend image
docker-compose build --no-cache frontend
```

**4. Permission Issues**
```bash
# Fix file permissions
sudo chown -R $USER:$USER ./uploads
sudo chmod -R 755 ./uploads
```

### Debug Mode
```bash
# Run containers in debug mode
docker-compose -f docker-compose.yml -f docker-compose.debug.yml up

# Access container shell
docker exec -it vulnerable_backend sh
docker exec -it vulnerable_frontend sh
```

### Log Analysis
```bash
# View all logs
docker-compose logs

# Follow specific service logs
docker-compose logs -f backend

# View logs with timestamps
docker-compose logs -t
```

## Cleanup

### Stop Application
```bash
# Stop all services
docker-compose down

# Stop and remove volumes (deletes all data)
docker-compose down -v
```

### Remove Images
```bash
# Remove application images
docker rmi vulnerable-mern-app_backend
docker rmi vulnerable-mern-app_frontend

# Remove all unused images
docker image prune -a
```

### Complete Cleanup
```bash
# Stop and remove everything
docker-compose down -v --rmi all

# Remove unused volumes
docker volume prune

# Remove unused networks
docker network prune
```

## Development Mode

### Hot Reload Setup
```bash
# For development with hot reload
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up
```

### Code Changes
- Backend changes: Restart backend container
- Frontend changes: Restart frontend container
- Database changes: Restart MongoDB container

### Testing
```bash
# Run tests in container
docker-compose exec backend npm test
docker-compose exec frontend npm test

# Run security tests
docker-compose exec backend npm run test:security
```

## Production Considerations

⚠️ **WARNING: This application is intentionally vulnerable and should NEVER be deployed to production!**

If you need to deploy a secure version:

1. Apply all fixes from the [FIXES_GUIDE.md](docs/FIXES_GUIDE.md)
2. Use strong, unique secrets
3. Enable HTTPS
4. Configure proper firewall rules
5. Use production-grade database
6. Implement monitoring and logging
7. Regular security updates

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [MongoDB Docker Image](https://hub.docker.com/_/mongo)
- [Node.js Docker Image](https://hub.docker.com/_/node)

---

**Remember: This application is for educational purposes only. Always use in isolated, controlled environments.**
