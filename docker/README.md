# Docker Deployment Guide

Complete Docker setup for running the entire project-dapp stack with a single command.

## 🚀 Quick Start

```bash
# 1. Navigate to docker directory
cd docker

# 2. Copy environment template
cp .env.example .env

# 3. Edit .env with your configuration
nano .env  # or use your preferred editor

# 4. Start all services
docker-compose up -d

# 5. Check service status
docker-compose ps
```

**Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- PostgreSQL: localhost:5432
- Redis: localhost:6379

---

## 📦 Services

### Frontend (React + Vite)
- **Container:** `project-dapp-frontend`
- **Port:** 3000 (configurable via `FRONTEND_PORT`)
- **Technology:** React 19, TypeScript, Tailwind CSS
- **Web Server:** Nginx
- **Build:** Multi-stage production build

### Backend (Express API)
- **Container:** `project-dapp-backend`
- **Port:** 4000 (configurable via `BACKEND_PORT`)
- **Technology:** Node.js, Express, TypeScript, Ethers.js
- **Features:** Redis caching, PostgreSQL integration

### PostgreSQL Database
- **Container:** `project-dapp-postgres`
- **Port:** 5432 (configurable via `POSTGRES_PORT`)
- **Version:** PostgreSQL 15 Alpine
- **Volume:** `postgres_data` (persistent storage)

### Redis Cache
- **Container:** `project-dapp-redis`
- **Port:** 6379 (configurable via `REDIS_PORT`)
- **Version:** Redis 7 Alpine
- **Volume:** `redis_data` (persistent storage)

---

## 🔧 Configuration

### Environment Variables

Edit `docker/.env` with your configuration:

```bash
# Required - Get from https://infura.io/
INFURA_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID

# Required - Get from https://etherscan.io/apis
VITE_ETHERSCAN_API_KEY=YOUR_API_KEY

# Required - Your token contract address
VITE_TOKEN_CONTRACT_ADDRESS=0x...

# Optional - Database credentials
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=eth_balances_db

# Optional - Service ports
FRONTEND_PORT=3000
BACKEND_PORT=4000
POSTGRES_PORT=5432
REDIS_PORT=6379
```

---

## 📋 Docker Commands

### Starting Services

```bash
# Start all services in background
docker-compose up -d

# Start with build (if Dockerfiles changed)
docker-compose up -d --build

# Start specific service
docker-compose up -d backend

# View logs while starting
docker-compose up
```

### Stopping Services

```bash
# Stop all services
docker-compose stop

# Stop and remove containers
docker-compose down

# Stop and remove containers + volumes (⚠️ deletes data)
docker-compose down -v
```

### Viewing Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend

# Last 100 lines
docker-compose logs --tail=100 backend
```

### Service Status

```bash
# Check running containers
docker-compose ps

# Check service health
docker-compose ps --services --filter "status=running"
```

### Rebuilding

```bash
# Rebuild all services
docker-compose build

# Rebuild specific service
docker-compose build backend

# Rebuild without cache
docker-compose build --no-cache
```

### Accessing Containers

```bash
# Backend shell
docker-compose exec backend sh

# PostgreSQL shell
docker-compose exec postgres psql -U postgres -d eth_balances_db

# Redis CLI
docker-compose exec redis redis-cli
```

---

## 🗄️ Data Persistence

### Volumes

Docker Compose creates two volumes for data persistence:

- **postgres_data** - PostgreSQL database files
- **redis_data** - Redis persistence files

### Managing Volumes

```bash
# List volumes
docker volume ls

# Inspect volume
docker volume inspect docker_postgres_data

# Backup PostgreSQL
docker-compose exec postgres pg_dump -U postgres eth_balances_db > backup.sql

# Restore PostgreSQL
docker-compose exec -T postgres psql -U postgres eth_balances_db < backup.sql

# Remove volumes (⚠️ deletes all data)
docker-compose down -v
```

---

## 🔍 Troubleshooting

### Services Not Starting

**Check logs:**
```bash
docker-compose logs backend
docker-compose logs postgres
```

**Common issues:**
1. Port already in use - Change port in `.env`
2. Missing environment variables - Check `.env` file
3. Build errors - Try `docker-compose build --no-cache`

---

### Database Connection Issues

**Check PostgreSQL is healthy:**
```bash
docker-compose ps postgres
```

**Test connection:**
```bash
docker-compose exec postgres pg_isready -U postgres
```

**View database logs:**
```bash
docker-compose logs postgres
```

---

### Redis Connection Issues

**Check Redis is healthy:**
```bash
docker-compose exec redis redis-cli ping
# Should return: PONG
```

**View Redis logs:**
```bash
docker-compose logs redis
```

---

### Frontend Not Loading

**Check nginx logs:**
```bash
docker-compose logs frontend
```

**Verify build completed:**
```bash
docker-compose exec frontend ls -la /usr/share/nginx/html
```

**Test locally:**
```bash
curl http://localhost:3000
```

---

### Backend API Errors

**Check health endpoint:**
```bash
curl http://localhost:4000/health
```

**View environment variables:**
```bash
docker-compose exec backend env | grep -E 'INFURA|DATABASE|REDIS'
```

**Check network connectivity:**
```bash
# Backend to PostgreSQL
docker-compose exec backend ping postgres

# Backend to Redis
docker-compose exec backend ping redis
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│         Docker Network (dapp-network)   │
│                                         │
│  ┌──────────┐      ┌──────────┐       │
│  │ Frontend │      │ Backend  │       │
│  │  :3000   │─────▶│  :4000   │       │
│  └──────────┘      └────┬─────┘       │
│                          │              │
│                    ┌─────┴─────┐       │
│                    │           │       │
│              ┌─────▼────┐ ┌───▼────┐  │
│              │PostgreSQL│ │ Redis  │  │
│              │  :5432   │ │ :6379  │  │
│              └──────────┘ └────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

---

## 🧪 Testing

### Health Checks

All services have health checks configured:

```bash
# Check all health statuses
docker-compose ps

# Healthy services show: Up (healthy)
```

### Manual Testing

```bash
# Frontend
curl http://localhost:3000

# Backend health
curl http://localhost:4000/health

# Backend API
curl http://localhost:4000/api/block-number

# PostgreSQL
docker-compose exec postgres psql -U postgres -d eth_balances_db -c "SELECT COUNT(*) FROM balance_history;"

# Redis
docker-compose exec redis redis-cli PING
```

---

## 🔄 Updates and Maintenance

### Updating Services

```bash
# Pull latest images
docker-compose pull

# Rebuild and restart
docker-compose up -d --build

# Remove old images
docker image prune -a
```

### Monitoring Resources

```bash
# View resource usage
docker stats

# Specific containers
docker stats project-dapp-backend project-dapp-frontend
```

---

## 🛡️ Security Best Practices

1. **Never commit `.env` files** - Contains sensitive credentials
2. **Use strong passwords** - Change default PostgreSQL password
3. **Limit port exposure** - Only expose necessary ports
4. **Regular updates** - Keep Docker images updated
5. **Use secrets** - For production, use Docker secrets instead of .env

---

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Frontend README](../frontend-tier1/README.md)
- [Backend README](../backend-tier2/README.md)
- [Root README](../README.md)

---

## 👨‍💻 Author

**Elmer "Mhel" Pineda**

Crafted with ❤️ for Ardata Technical Assessment
