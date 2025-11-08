# PostgreSQL Database Setup Guide

## Prerequisites
- Docker and Docker Compose installed
- Node.js 18+ installed

## Quick Start

### 1. Start PostgreSQL Container
```bash
docker-compose up -d
```

This will:
- Pull the PostgreSQL 15 Alpine image
- Create a new container named `kanban-postgres`
- Set up the database `kanban_db` with user `kanban_user`
- Map port 5432 on your local machine

### 2. Verify PostgreSQL is Running
```bash
docker ps
# Look for "kanban-postgres" in the running containers

# Or check database connection
docker-compose logs postgres
```

### 3. Create the Database Schema
```bash
# Run Prisma migrations (creates all tables)
npx prisma migrate dev --name init
```

This will:
- Generate the Prisma Client
- Create all tables in PostgreSQL
- Seed the database (optional)

### 4. Start the Next.js Application
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

---

## Database Configuration

**Connection Details:**
- **Host**: `localhost`
- **Port**: `5432`
- **Database**: `kanban_db`
- **Username**: `kanban_user`
- **Password**: `kanban_secure_password_2024`

**DATABASE_URL** (in `.env.local`):
```
postgresql://kanban_user:kanban_secure_password_2024@localhost:5432/kanban_db
```

---

## Database Schema

### Tables

#### users
- `id` (String, Primary Key, CUID)
- `username` (String, Unique)
- `email` (String, Unique)
- `passwordHash` (String)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

**Indexes**: `email`, `username`

#### boards
- `id` (String, Primary Key, CUID)
- `name` (String)
- `userId` (String, Foreign Key → users.id)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

**Indexes**: `userId`

#### columns
- `id` (String, Primary Key, CUID)
- `title` (String)
- `order` (Int)
- `boardId` (String, Foreign Key → boards.id)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

**Indexes**: `boardId`

#### cards
- `id` (String, Primary Key, CUID)
- `title` (String)
- `description` (String, Optional)
- `order` (Int)
- `columnId` (String, Foreign Key → columns.id)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

**Indexes**: `columnId`

#### notes
- `id` (String, Primary Key, CUID)
- `content` (String)
- `cardId` (String, Foreign Key → cards.id)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

**Indexes**: `cardId`

#### configurations
- `id` (String, Primary Key, CUID)
- `key` (String, Unique)
- `value` (String)
- `description` (String, Optional)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

**Indexes**: `key`

---

## Common Commands

### View Database
```bash
# Connect to PostgreSQL CLI
docker exec -it kanban-postgres psql -U kanban_user -d kanban_db

# List tables
\dt

# Exit
\q
```

### Reset Database
```bash
# Delete all data and migrations
npx prisma migrate reset
```

### View Prisma Studio (GUI Database Browser)
```bash
npx prisma studio
```

Opens at `http://localhost:5555`

### Stop PostgreSQL
```bash
docker-compose down
```

### Stop and Remove All Data
```bash
docker-compose down -v
```

---

## Troubleshooting

### Connection Refused Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution**: Make sure PostgreSQL container is running:
```bash
docker-compose up -d
docker ps  # Verify kanban-postgres is running
```

### Database Already Exists
If you get errors about the database already existing:
```bash
# Reset the database (WARNING: Deletes all data)
npx prisma migrate reset
```

### Port Already in Use
If port 5432 is already in use, modify `docker-compose.yml`:
```yaml
ports:
  - "5433:5432"  # Use 5433 instead of 5432
```

Then update `.env.local`:
```
DATABASE_URL="postgresql://kanban_user:kanban_secure_password_2024@localhost:5433/kanban_db"
```

---

## Security Notes

⚠️ **IMPORTANT**: This setup is for **LOCAL DEVELOPMENT ONLY**

For production deployment:
1. Change all default passwords in `.env.local`
2. Use environment variables for sensitive data
3. Enable SSL/TLS for database connections
4. Use a managed database service (AWS RDS, Google Cloud SQL, Heroku Postgres)
5. Implement proper access controls and firewall rules

---

## Next Steps

1. Start PostgreSQL: `docker-compose up -d`
2. Create schema: `npx prisma migrate dev --name init`
3. Start app: `npm run dev`
4. Register user at `/auth/register`
5. Create and manage boards
6. Migrate old localStorage data using `/migrate` tool
