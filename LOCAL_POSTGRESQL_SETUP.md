# Local PostgreSQL Setup Guide (Windows)

## Prerequisites

You need PostgreSQL 15+ installed on your Windows PC.

## Step 1: Install PostgreSQL on Windows

### Option A: Download from PostgreSQL Official Website
1. Go to: https://www.postgresql.org/download/windows/
2. Download PostgreSQL 15 or later
3. Run the installer
4. During installation, set:
   - **Port**: `5432` (default)
   - **Superuser password**: Remember this! (you'll need it)
   - **Default locale**: English, United States

### Option B: Using Chocolatey (if you have it installed)
```bash
choco install postgresql
```

### Option C: Using Windows Package Manager
```bash
winget install PostgreSQL.PostgreSQL
```

## Step 2: Verify PostgreSQL Installation

Open PowerShell and run:
```bash
psql --version
```

Should show: `psql (PostgreSQL) 15.x ...` or higher

## Step 3: Create Database and User

Open PostgreSQL Command Line (psql):

```bash
psql -U postgres
```

Enter your superuser password when prompted.

Then run these commands:

```sql
-- Create database
CREATE DATABASE kanban_db;

-- Create user
CREATE USER kanban_user WITH PASSWORD 'kanban_secure_password_2024';

-- Grant permissions
ALTER ROLE kanban_user SET client_encoding TO 'utf8';
ALTER ROLE kanban_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE kanban_user SET default_transaction_deferrable TO on;
ALTER ROLE kanban_user SET default_transaction_read_only TO off;

-- Grant all privileges
GRANT ALL PRIVILEGES ON DATABASE kanban_db TO kanban_user;

-- Exit
\q
```

## Step 4: Verify Database Creation

```bash
psql -U kanban_user -d kanban_db -h localhost
```

You should connect successfully. If it asks for password, enter: `kanban_secure_password_2024`

Then type `\q` to exit.

## Step 5: Update .env.local

Your `.env.local` already has the correct configuration:

```env
DATABASE_URL="postgresql://kanban_user:kanban_secure_password_2024@localhost:5432/kanban_db"
JWT_SECRET="your_super_secret_jwt_key_change_this_in_production_12345678"
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

This should work as-is if you used the same credentials above.

## Step 6: Create Database Schema

Run Prisma migrations:

```bash
npx prisma migrate dev --name init
```

This will:
- Create all tables
- Set up indexes
- Generate Prisma Client

## Step 7: Start Application

```bash
npm run dev
```

Access at: **http://localhost:3000**

---

## Managing Your Local Database

### View Database GUI
```bash
npx prisma studio
```
Opens at `http://localhost:5555`

### Connect with psql CLI
```bash
psql -U kanban_user -d kanban_db
```

### Useful psql Commands
```sql
\dt                    -- List tables
\d users              -- Show table structure
SELECT * FROM users;  -- Query data
\q                    -- Exit
```

### Reset Database
```bash
# Delete all data
psql -U kanban_user -d kanban_db -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

# Or run migrations fresh
npx prisma migrate reset
```

---

## Troubleshooting

### "psql: error: could not connect to server"

**Solution**: PostgreSQL service is not running

On Windows, start PostgreSQL service:
```bash
# PowerShell (as Administrator)
Start-Service postgresql-x64-15

# Or find it in Services app (services.msc)
```

### "password authentication failed for user 'kanban_user'"

**Solution**: Password is incorrect

1. Reset user password:
```bash
psql -U postgres
ALTER USER kanban_user PASSWORD 'kanban_secure_password_2024';
\q
```

2. Update `.env.local` to match the new password

### "database 'kanban_db' does not exist"

**Solution**: Database wasn't created

Run the SQL commands from Step 3 again:
```bash
psql -U postgres
CREATE DATABASE kanban_db;
```

### "role 'kanban_user' does not exist"

**Solution**: User wasn't created

```bash
psql -U postgres
CREATE USER kanban_user WITH PASSWORD 'kanban_secure_password_2024';
GRANT ALL PRIVILEGES ON DATABASE kanban_db TO kanban_user;
```

### Prisma migration fails

**Solution**: Clear and retry
```bash
# Check migration status
npx prisma migrate status

# Reset everything
npx prisma migrate reset

# Then run fresh
npx prisma migrate dev --name init
```

---

## Quick Start Summary

1. **Install PostgreSQL 15+**
   - Download from https://www.postgresql.org/download/windows/
   - Run installer

2. **Create Database & User**
   ```bash
   psql -U postgres
   CREATE DATABASE kanban_db;
   CREATE USER kanban_user WITH PASSWORD 'kanban_secure_password_2024';
   GRANT ALL PRIVILEGES ON DATABASE kanban_db TO kanban_user;
   \q
   ```

3. **Run Migrations**
   ```bash
   npx prisma migrate dev --name init
   ```

4. **Start Application**
   ```bash
   npm run dev
   ```

5. **Access at**
   http://localhost:3000

---

## Database Credentials Reference

```
Host:     localhost
Port:     5432
Database: kanban_db
User:     kanban_user
Password: kanban_secure_password_2024
```

---

## Stop/Start PostgreSQL Service

### Start PostgreSQL
```bash
# PowerShell as Administrator
Start-Service postgresql-x64-15

# Or in Services app (Win+R → services.msc)
Find "postgresql-x64-15" and click "Start"
```

### Stop PostgreSQL
```bash
# PowerShell as Administrator
Stop-Service postgresql-x64-15

# Or in Services app
Find "postgresql-x64-15" and click "Stop"
```

---

## Next Steps

1. ✅ Install PostgreSQL
2. ✅ Create database and user
3. ✅ Run migrations: `npx prisma migrate dev --name init`
4. ✅ Start app: `npm run dev`
5. 🔄 Test API endpoints
6. 🔄 Integrate with frontend

Ready to go! 🚀
