# Run Database Setup

## Automatic Setup (Easiest)

Run this PowerShell script to automatically create the database and user:

```powershell
powershell -ExecutionPolicy Bypass -File setup_database.ps1
```

This will:
1. Create database `kanban_db`
2. Create user `kanban_user`
3. Grant all necessary permissions

## After Setup

Once the script completes successfully, run:

```bash
# Create database schema
npx prisma migrate dev --name init

# Start the application
npm run dev
```

Access at: **http://localhost:3000**

## If Script Fails

If you get a password prompt, see **SETUP_DATABASE.md** for manual instructions.

---

## Verify Setup Works

Once complete, test the connection:

```bash
psql -U kanban_user -d kanban_db
```

Should connect successfully. Exit with: `\q`

---

**That's it! 🚀**
