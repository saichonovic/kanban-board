# Quick Start - Local PostgreSQL

## Install PostgreSQL (One-time Setup)

1. **Download PostgreSQL 15**
   - Visit: https://www.postgresql.org/download/windows/
   - Download the installer
   - Run installer and remember your superuser password

2. **Create Database & User**
   Open PowerShell and run:
   ```bash
   psql -U postgres
   ```

   Then paste these commands:
   ```sql
   CREATE DATABASE kanban_db;
   CREATE USER kanban_user WITH PASSWORD 'kanban_secure_password_2024';
   GRANT ALL PRIVILEGES ON DATABASE kanban_db TO kanban_user;
   \q
   ```

3. **Verify Connection**
   ```bash
   psql -U kanban_user -d kanban_db
   \q
   ```

## Setup Application

```bash
# 1. Install dependencies (one-time)
npm install

# 2. Create database schema
npx prisma migrate dev --name init

# 3. Start application
npm run dev
```

Access: **http://localhost:3000**

## Daily Commands

```bash
# Start PostgreSQL (if not auto-starting)
Start-Service postgresql-x64-15

# Start application
npm run dev

# View database UI
npx prisma studio

# Check database
psql -U kanban_user -d kanban_db

# Stop PostgreSQL
Stop-Service postgresql-x64-15
```

## Test API

```bash
# Register user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "TestPass123!",
    "confirmPassword": "TestPass123!"
  }'
```

## Database Credentials

```
Host:     localhost
Port:     5432
Database: kanban_db
User:     kanban_user
Password: kanban_secure_password_2024
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Cannot connect | Start service: `Start-Service postgresql-x64-15` |
| Wrong password | Check `.env.local` or reset user password |
| Database not found | Create with: `psql -U postgres -c "CREATE DATABASE kanban_db;"` |
| Need fresh start | Run: `npx prisma migrate reset` |

## Full Documentation

- **LOCAL_POSTGRESQL_SETUP.md** - Detailed setup guide
- **GETTING_STARTED.md** - General quick reference
- **SETUP_INSTRUCTIONS.md** - Complete configuration

---

**Everything is ready! Just install PostgreSQL and run `npm run dev`** 🚀
