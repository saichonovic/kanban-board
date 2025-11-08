# Setup PostgreSQL Database - Manual Instructions

## Step 1: Open PostgreSQL Interactive Terminal

Open PowerShell and run:
```bash
psql -U postgres
```

You may be prompted for a password - enter your PostgreSQL superuser password (set during installation).

If you're in the psql terminal, you'll see: `postgres=#`

## Step 2: Copy and Paste Setup Commands

Once you're in psql, copy and paste these commands one by one:

```sql
-- Create database
CREATE DATABASE kanban_db;
```

Press Enter. You should see: `CREATE DATABASE`

Then run:
```sql
-- Create user
CREATE USER kanban_user WITH PASSWORD 'kanban_secure_password_2024';
```

You should see: `CREATE ROLE`

Then run:
```sql
-- Grant permissions
ALTER ROLE kanban_user SET client_encoding TO 'utf8';
ALTER ROLE kanban_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE kanban_user SET default_transaction_deferrable TO on;
ALTER ROLE kanban_user SET default_transaction_read_only TO off;
```

Should see: `ALTER ROLE` (multiple times)

Then run:
```sql
-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE kanban_db TO kanban_user;
```

Should see: `GRANT`

## Step 3: Exit psql

Type:
```
\q
```

And press Enter.

## Step 4: Verify Setup

Test the connection:
```bash
psql -U kanban_user -d kanban_db
```

If it connects successfully, type `\q` to exit.

## Step 5: Run Migrations

Once database is set up, run:
```bash
npx prisma migrate dev --name init
```

This will create all tables.

## Step 6: Start Application

```bash
npm run dev
```

---

## If You Get Errors

### "Database already exists"
Run:
```sql
DROP DATABASE IF EXISTS kanban_db;
CREATE DATABASE kanban_db;
```

### "Role already exists"
Run:
```sql
DROP ROLE IF EXISTS kanban_user;
CREATE USER kanban_user WITH PASSWORD 'kanban_secure_password_2024';
GRANT ALL PRIVILEGES ON DATABASE kanban_db TO kanban_user;
```

### "Connection refused"
PostgreSQL service is not running. Start it:
```bash
Start-Service postgresql-x64-15
```

---

## Need Help?

See the script file: `setup_db.sql` (included in project)

You can also run the setup script if you have psql configured to accept password:
```bash
psql -U postgres -f setup_db.sql
```

But the manual copy-paste method is usually easiest on Windows.
