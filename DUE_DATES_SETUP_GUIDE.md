# Due Dates and Reminders Feature - Setup Guide

This guide will help you set up and integrate the due dates and reminders feature into your Kanban Board application.

## Overview

The due dates and reminders feature allows users to:
- Set due dates and times for tasks
- Receive automatic email and in-app notifications 1 hour and 1 day before the due date
- Manage notification preferences
- View and manage notifications
- See visual due date indicators on cards (overdue, today, tomorrow, upcoming)

## Prerequisites

Before setting up this feature, ensure you have:
- Node.js v16+ and npm
- PostgreSQL 13+
- Redis (for background job processing)
- An SMTP server for sending emails (local or cloud-based)

## Installation Steps

### 1. Database Migration

Since PostgreSQL is not running, you'll need to run the migration when your database is available:

```bash
# When PostgreSQL is running
npm run prisma migrate dev --name add_due_dates_and_reminders
```

This will create the following new tables:
- `reminders`: Tracks reminder notifications
- `notification_preferences`: Stores user notification settings
- `notifications`: Stores in-app notifications

And adds:
- `dueDate` field to the `cards` table

### 2. Environment Configuration

Update your `.env` file with the required settings (copy from `.env.example`):

```env
# Email Configuration (choose one option below)

# Option 1: Local Mailhog (for development)
SMTP_HOST="localhost"
SMTP_PORT="1025"
SMTP_SECURE="false"

# Option 2: Gmail with App Password
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_SECURE="true"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-specific-password"

# Option 3: Mailtrap or SendGrid
SMTP_HOST="live.smtp.mailtrap.io"
SMTP_PORT="587"
SMTP_SECURE="true"
SMTP_USER="api"
SMTP_PASSWORD="your-mailtrap-password"

# Email sender address
EMAIL_FROM="noreply@kanban-board.local"

# Redis Configuration
REDIS_HOST="localhost"
REDIS_PORT="6379"
REDIS_PASSWORD=""
```

### 3. Install Dependencies

All required packages have been installed:
- `bull`: Background job queue
- `redis`: Redis client
- `nodemailer`: Email sending
- `ioredis`: Advanced Redis client

If you need to reinstall:
```bash
npm install
```

### 4. Set Up Redis

#### Option 1: Local Installation

**macOS (using Homebrew):**
```bash
brew install redis
brew services start redis
```

**Ubuntu/Debian:**
```bash
sudo apt-get install redis-server
sudo systemctl start redis-server
```

**Windows:**
Download from https://github.com/microsoftarchive/redis/releases

#### Option 2: Docker

```bash
docker run -d -p 6379:6379 redis:latest
```

#### Option 3: Cloud Service

Use a managed Redis service like:
- AWS ElastiCache
- Google Cloud Memorystore
- Redis Cloud (redis.com)

### 5. Set Up Email Service

#### Option 1: Mailhog (Recommended for Development)

Mailhog is a local SMTP server that captures emails without sending them.

**Using Docker:**
```bash
docker run -d -p 1025:1025 -p 8025:8025 mailhog/mailhog
```

Access the UI at http://localhost:8025

**Using Homebrew (macOS):**
```bash
brew install mailhog
brew services start mailhog
```

**Configuration:**
```env
SMTP_HOST="localhost"
SMTP_PORT="1025"
SMTP_SECURE="false"
```

#### Option 2: Gmail

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Use the generated password in `.env`:

```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_SECURE="true"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-specific-password"
```

#### Option 3: Mailtrap

1. Sign up at https://mailtrap.io
2. Get your SMTP credentials
3. Configure in `.env`:

```env
SMTP_HOST="live.smtp.mailtrap.io"
SMTP_PORT="587"
SMTP_SECURE="true"
SMTP_USER="api"
SMTP_PASSWORD="your-mailtrap-token"
```

### 6. Initialize Reminder Processing

Create a server initialization file or middleware to start the reminder processor:

**File: `lib/reminder-scheduler.ts`** (Example initialization)

```typescript
import { scheduleReminderCheck, initializeReminderProcessor } from "@/lib/reminder-processor";

export async function initializeReminders() {
  try {
    // Initialize the reminder processor
    await initializeReminderProcessor();

    // Start periodic check for reminders (every minute)
    await scheduleReminderCheck();

    console.log("Reminder system initialized");
  } catch (error) {
    console.error("Failed to initialize reminder system:", error);
  }
}
```

**In your `app/page.tsx` or a layout file:**

```typescript
"use client";

import { useEffect } from "react";
import { initializeReminders } from "@/lib/reminder-scheduler";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Initialize reminders on app startup (client-side)
    // For production, consider running this on the server instead
    if (typeof window !== "undefined") {
      // Fetch to trigger server-side initialization
      fetch("/api/init/reminders").catch(console.error);
    }
  }, []);

  return (
    <html>
      <body>{children}</body>
    </html>
  );
}
```

**Create an API route for initialization: `app/api/init/reminders/route.ts`**

```typescript
import { NextResponse } from "next/server";
import { initializeReminderProcessor, scheduleReminderCheck } from "@/lib/reminder-processor";

let initialized = false;

export async function GET() {
  try {
    if (!initialized) {
      await initializeReminderProcessor();
      await scheduleReminderCheck();
      initialized = true;
    }

    return NextResponse.json({
      message: "Reminder system initialized",
      status: "active",
    });
  } catch (error) {
    console.error("Initialization error:", error);
    return NextResponse.json(
      { error: "Failed to initialize reminders" },
      { status: 500 }
    );
  }
}
```

## API Endpoints

### Task Management

#### Create Card with Due Date
```
POST /api/cards
Content-Type: application/json
Authorization: Bearer <token>

{
  "title": "Complete project proposal",
  "description": "Finish the Q4 proposal",
  "columnId": "col_123",
  "dueDate": "2024-12-15T14:30:00Z"
}
```

#### Update Card Due Date
```
PATCH /api/cards/:id
Content-Type: application/json
Authorization: Bearer <token>

{
  "dueDate": "2024-12-20T09:00:00Z"
}
```

#### Clear Due Date
```
PATCH /api/cards/:id
Content-Type: application/json
Authorization: Bearer <token>

{
  "dueDate": null
}
```

### Notification Preferences

#### Get User Preferences
```
GET /api/notifications/preferences
Authorization: Bearer <token>
```

Response:
```json
{
  "message": "Preferences retrieved successfully",
  "preferences": {
    "id": "pref_123",
    "userId": "user_123",
    "emailNotifications": true,
    "inAppNotifications": true,
    "reminderTimings": "1h,1d",
    "createdAt": "2024-12-01T00:00:00Z",
    "updatedAt": "2024-12-01T00:00:00Z"
  }
}
```

#### Update Preferences
```
PATCH /api/notifications/preferences
Content-Type: application/json
Authorization: Bearer <token>

{
  "emailNotifications": true,
  "inAppNotifications": true,
  "reminderTimings": "30m,1h,1d"
}
```

### Notifications

#### Get Notifications
```
GET /api/notifications?unread=true&limit=50&offset=0
Authorization: Bearer <token>
```

Response:
```json
{
  "message": "Notifications retrieved successfully",
  "notifications": [
    {
      "id": "notif_123",
      "title": "Task Due Date Reminder",
      "message": "Your task \"Complete report\" is due in 1 hour",
      "type": "due_date_reminder",
      "read": false,
      "readAt": null,
      "cardId": "card_123",
      "createdAt": "2024-12-10T13:30:00Z",
      "updatedAt": "2024-12-10T13:30:00Z",
      "card": {
        "id": "card_123",
        "title": "Complete report"
      }
    }
  ],
  "pagination": {
    "total": 15,
    "limit": 50,
    "offset": 0,
    "hasMore": false
  }
}
```

#### Mark Notification as Read
```
PATCH /api/notifications/:id
Authorization: Bearer <token>
```

#### Delete Notification
```
DELETE /api/notifications/:id
Authorization: Bearer <token>
```

## Frontend Integration

### Using the DatePicker Component

```tsx
import { DatePicker } from "@/components/DatePicker";
import { useState } from "react";

export function MyComponent() {
  const [dueDate, setDueDate] = useState<string | null>(null);

  const handleDateChange = (date: string | null) => {
    setDueDate(date);
    // Make API call to update card
  };

  return (
    <DatePicker
      value={dueDate}
      onChange={handleDateChange}
      placeholder="Select due date"
    />
  );
}
```

### Using the NotificationBell Component

```tsx
import { NotificationBell } from "@/components/NotificationBell";
import { useEffect, useState } from "react";
import { Notification } from "@/lib/types";

export function Header() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    // Fetch notifications
    fetch("/api/notifications")
      .then(r => r.json())
      .then(data => setNotifications(data.notifications));
  }, []);

  const handleMarkAsRead = async (id: string) => {
    await fetch(`/api/notifications/${id}`, { method: "PATCH" });
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/notifications/${id}`, { method: "DELETE" });
  };

  return (
    <NotificationBell
      notifications={notifications}
      onMarkAsRead={handleMarkAsRead}
      onDelete={handleDelete}
    />
  );
}
```

## Reminder Timing

The system sends reminders at the following times before the due date:
- **1 day before**: Sent 24 hours before the due date
- **1 hour before**: Sent 1 hour before the due date

You can customize these timings in the `NotificationPreference` model by updating the `reminderTimings` field (comma-separated values like "30m,1h,1d").

## Troubleshooting

### Reminders not being sent

1. **Check Redis connection:**
   ```bash
   redis-cli ping
   # Should return: PONG
   ```

2. **Check email configuration:**
   - Test with Mailhog: http://localhost:8025
   - Verify SMTP credentials in `.env`

3. **Check database:**
   - Run migrations: `npx prisma migrate deploy`
   - Check for migration errors: `npx prisma migrate status`

4. **Monitor logs:**
   ```bash
   npm run dev
   # Look for "Reminder processor initialized"
   # Look for "Checking reminders" messages
   ```

### Database migration errors

If the migration fails after startup:

```bash
# Reset and recreate database (⚠️ deletes all data)
npx prisma migrate reset

# Or manually run the migration
npx prisma migrate deploy
```

### Email not arriving

1. Check Mailhog UI (http://localhost:8025) for sent emails
2. Verify SMTP credentials
3. Check email spam folder
4. Review console logs for email errors

## Performance Considerations

- **Reminder Check Interval**: Currently set to 60 seconds. For high-traffic apps, consider increasing to 5 minutes
- **Redis Memory**: Monitor Redis usage with `redis-cli info`
- **Database Indexes**: Indexes are set on `dueDate`, `sent`, and `createdAt` for optimal query performance

## Security Notes

1. **JWT Secret**: Change `JWT_SECRET` in production
2. **SMTP Credentials**: Never commit credentials to git
3. **Rate Limiting**: Consider adding rate limiting to notification endpoints
4. **Email Verification**: Consider verifying user emails before sending notifications

## Future Enhancements

- Custom reminder timings per task
- Recurring tasks
- Task priority levels
- Email digest (combine multiple reminders into one email)
- Push notifications via FCM or APNs
- Slack/Teams integration
- Webhook support for external integrations

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review the console logs
3. Check the GitHub issues
4. Create a detailed bug report with logs

