# PostgreSQL Database Integration - Setup Instructions

This guide will help you set up and run the Kanban Board application with PostgreSQL database on your local PC.

## Overview

The application now includes:
- **Backend**: Next.js API routes with PostgreSQL
- **Database**: Docker containerized PostgreSQL 15
- **Authentication**: JWT tokens with bcrypt password hashing
- **ORM**: Prisma for type-safe database operations

## Prerequisites

1. **Docker & Docker Compose** - [Install here](https://www.docker.com/products/docker-desktop)
2. **Node.js 18+** - [Install here](https://nodejs.org/)
3. **npm** (comes with Node.js)

## Step-by-Step Setup

### Step 1: Start PostgreSQL Container

```bash
docker-compose up -d
```

This command will:
- Pull PostgreSQL 15 Alpine image
- Create container `kanban-postgres`
- Create database `kanban_db`
- Set up user `kanban_user` with password `kanban_secure_password_2024`

**Verify it's running:**
```bash
docker ps | grep kanban-postgres
# OR check logs:
docker-compose logs postgres
```

### Step 2: Install Dependencies

All required packages should already be installed from the merge, but verify:

```bash
npm install
```

This will install:
- `@prisma/client` - Database ORM
- `prisma` - Database tools
- `@google/generative-ai` - Gemini API
- `jose` - JWT handling
- `bcrypt` - Password hashing
- Other existing dependencies

### Step 3: Create Database Schema

Run Prisma migrations to create all tables:

```bash
npx prisma migrate dev --name init
```

**What this does:**
- Generates Prisma Client
- Creates all tables (users, boards, columns, cards, notes, configurations)
- Sets up indexes and relationships
- Creates migration history

**You should see output like:**
```
✔ Successfully created a new migration and updated your Prisma schema in .prisma/migrations
✔ Run the following command to apply the migrations:
  npx prisma db push
```

### Step 4: Verify Database Setup

**Option A: Using Prisma Studio (Recommended)**
```bash
npx prisma studio
```
Opens at `http://localhost:5555` - visual database browser

**Option B: Using PostgreSQL CLI**
```bash
docker exec -it kanban-postgres psql -U kanban_user -d kanban_db

# In the PSQL console:
\dt                    # List all tables
\d users              # Show users table schema
SELECT * FROM users;  # Query users
\q                    # Exit
```

### Step 5: Start the Next.js Application

```bash
npm run dev
```

**You should see:**
```
> kanban-board@0.1.0 dev
> next dev

  ▲ Next.js 14.2.33
  - Local:        http://localhost:3000
```

Access the app at: **http://localhost:3000**

---

## Using the Application

### 1. Register a New User

```bash
# POST http://localhost:3000/api/auth/register
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!"
}
```

**Password Requirements:**
- At least 8 characters
- 1 uppercase letter
- 1 lowercase letter
- 1 number

### 2. Login

```bash
# POST http://localhost:3000/api/auth/login
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response includes JWT token:**
```json
{
  "message": "Login successful",
  "user": {
    "id": "user_id",
    "username": "john_doe",
    "email": "john@example.com"
  },
  "token": "eyJhbGc..."
}
```

### 3. Create a Board

```bash
# POST http://localhost:3000/api/boards
# Header: Authorization: Bearer {token}
{
  "name": "My Project"
}
```

The board is created with default columns: "To Do", "In Progress", "Done"

### 4. Create Cards and Notes

```bash
# POST http://localhost:3000/api/cards
# Header: Authorization: Bearer {token}
{
  "title": "Fix login bug",
  "description": "Users can't login with special characters",
  "columnId": "column_id_from_board"
}

# POST http://localhost:3000/api/notes
# Header: Authorization: Bearer {token}
{
  "content": "This is a comment on the card",
  "cardId": "card_id"
}
```

### 5. Drag & Drop Cards

The frontend UI supports drag-and-drop with automatic reordering via:
```bash
# PATCH http://localhost:3000/api/cards
# Header: Authorization: Bearer {token}
{
  "updates": [
    { "id": "card_id", "order": 0, "columnId": "new_column_id" },
    { "id": "card_id_2", "order": 1 }
  ]
}
```

---

## API Endpoints Reference

### Authentication
- **POST** `/api/auth/register` - Register new user
- **POST** `/api/auth/login` - Login user
- **GET** `/api/auth/me` - Get current user (requires token)

### Boards
- **GET** `/api/boards` - List all boards for user
- **POST** `/api/boards` - Create new board
- **GET** `/api/boards/[id]` - Get specific board
- **PATCH** `/api/boards/[id]` - Update board
- **DELETE** `/api/boards/[id]` - Delete board

### Cards
- **POST** `/api/cards` - Create new card
- **PATCH** `/api/cards/[id]` - Update card
- **PATCH** `/api/cards` - Bulk update cards (reorder)
- **DELETE** `/api/cards/[id]` - Delete card

### Notes
- **POST** `/api/notes` - Create new note
- **PATCH** `/api/notes/[id]` - Update note
- **DELETE** `/api/notes/[id]` - Delete note

---

## Environment Configuration

### .env.local

```env
# Database
DATABASE_URL="postgresql://kanban_user:kanban_secure_password_2024@localhost:5432/kanban_db"

# JWT
JWT_SECRET="your_super_secret_jwt_key_change_this_in_production_12345678"

# Gemini AI API
GEMINI_API_KEY=your_gemini_api_key_here

# API URLs
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

---

## Common Issues & Solutions

### 1. Port 5432 Already in Use

If PostgreSQL port is already in use:

```bash
# Find process using port 5432
netstat -ano | findstr :5432  # Windows
lsof -i :5432                  # Mac/Linux

# Change docker-compose.yml:
# ports:
#   - "5433:5432"  # Use 5433 instead

# Update .env.local:
DATABASE_URL="postgresql://kanban_user:kanban_secure_password_2024@localhost:5433/kanban_db"
```

### 2. "Cannot connect to database"

```bash
# Verify container is running
docker ps

# Check logs
docker-compose logs postgres

# Restart container
docker-compose restart postgres
```

### 3. "Prisma migration failed"

```bash
# Reset database (WARNING: Deletes all data)
npx prisma migrate reset

# Or push schema directly
npx prisma db push
```

### 4. "JWT token expired or invalid"

- Tokens are valid for 7 days
- Login again to get new token
- Check Authorization header format: `Bearer {token}`

### 5. "Unauthorized" errors

- Include `Authorization: Bearer {token}` header
- Token must be from valid login
- Token must not be expired

---

## Database Backup & Reset

### Backup Data

```bash
# Dump database to file
docker exec kanban-postgres pg_dump -U kanban_user kanban_db > backup.sql

# Restore from backup
docker exec -i kanban-postgres psql -U kanban_user kanban_db < backup.sql
```

### Reset Database

```bash
# Delete all data and recreate schema
npx prisma migrate reset

# Or manually
docker-compose down -v
docker-compose up -d
npx prisma migrate dev --name init
```

---

## Stop Services

### Stop PostgreSQL

```bash
docker-compose stop
```

### Stop PostgreSQL and Remove Data

```bash
docker-compose down -v
```

### Stop Next.js Application

Press `Ctrl+C` in the terminal running `npm run dev`

---

## Development Tips

### Enable Debug Logging

```env
DEBUG=prisma:*
```

### View All Prisma Migrations

```bash
npx prisma migrate status
```

### Generate Prisma Documentation

```bash
npx prisma generate
```

### Watch Database Changes

```bash
npx prisma studio
# Automatically refreshes every 5 seconds
```

---

## Security Notes

⚠️ **This is for LOCAL DEVELOPMENT ONLY**

For production, you MUST:
1. Change all default passwords
2. Use environment variables from `.env` file
3. Enable SSL/TLS for connections
4. Use managed database services (AWS RDS, Google Cloud SQL)
5. Implement rate limiting
6. Add CSRF protection
7. Enable HTTPS only

---

## File Structure

```
projectmanagemnt/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── register/route.ts
│   │   │   ├── login/route.ts
│   │   │   └── me/route.ts
│   │   ├── boards/[id]/route.ts
│   │   ├── boards/route.ts
│   │   ├── cards/[id]/route.ts
│   │   ├── cards/route.ts
│   │   ├── notes/[id]/route.ts
│   │   └── notes/route.ts
│   ├── page.tsx
│   └── layout.tsx
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── lib/
│   ├── auth.ts
│   └── types.ts
├── components/
│   ├── Board.tsx
│   ├── Card.tsx
│   ├── Column.tsx
│   └── ...
├── docker-compose.yml
├── .env.local
└── DATABASE_SETUP.md
```

---

## Next Steps

1. ✅ Start PostgreSQL: `docker-compose up -d`
2. ✅ Run migrations: `npx prisma migrate dev --name init`
3. ✅ Start app: `npm run dev`
4. 🔄 Register user at `/api/auth/register`
5. 🔄 Create boards and cards
6. 🔄 (Optional) Migrate old localStorage data

---

## Getting Help

- **PostgreSQL Issues**: Check `docker-compose logs postgres`
- **Prisma Issues**: Run `npx prisma diagnose`
- **API Issues**: Check browser Network tab
- **Database Issues**: Use `npx prisma studio`

---

**Happy coding! 🚀**
