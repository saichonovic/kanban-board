import { Queue, Worker } from "bull";
import { createClient } from "redis";
import { PrismaClient } from "@prisma/client";
import { NotificationService } from "./notification-service";

const prisma = new PrismaClient();

// Create Redis client
const redisClient = createClient({
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT || "6379"),
});

/**
 * Initialize reminder processing queue and worker
 */
export async function initializeReminderProcessor(): Promise<void> {
  try {
    await redisClient.connect();
    console.log("Connected to Redis");

    // Create reminder processing queue
    const reminderQueue = new Queue("reminders", {
      redis: {
        host: process.env.REDIS_HOST || "localhost",
        port: parseInt(process.env.REDIS_PORT || "6379"),
      },
    });

    // Process reminder jobs
    const worker = new Worker("reminders", async (job) => {
      console.log(`Processing reminder job: ${job.id}`);
      await processReminderJob(job.data);
    });

    worker.on("failed", (job, err) => {
      console.error(`Job ${job?.id} failed with error:`, err);
    });

    worker.on("completed", (job) => {
      console.log(`Job ${job.id} completed successfully`);
    });

    console.log("Reminder processor initialized");
    return;
  } catch (error) {
    console.error("Error initializing reminder processor:", error);
    throw error;
  }
}

/**
 * Schedule reminder check to run periodically
 * Runs every minute to check for reminders that should be sent
 */
export async function scheduleReminderCheck(): Promise<void> {
  try {
    // Run reminder check every minute
    setInterval(async () => {
      await checkAndProcessReminders();
    }, 60000); // 60 seconds

    console.log("Reminder check scheduled to run every minute");
  } catch (error) {
    console.error("Error scheduling reminder check:", error);
    throw error;
  }
}

/**
 * Check for upcoming due dates and queue reminders
 */
async function checkAndProcessReminders(): Promise<void> {
  try {
    const now = new Date();

    // Find all cards with due dates in the next 24 hours + 1 hour (for 1h and 1d reminders)
    const cardsWithDueDates = await prisma.card.findMany({
      where: {
        dueDate: {
          gte: new Date(now.getTime() - 24 * 60 * 60 * 1000), // 24 hours ago
          lte: new Date(now.getTime() + 24 * 60 * 60 * 1000), // 24 hours from now
        },
      },
      include: {
        reminders: true,
        column: {
          include: {
            board: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    });

    for (const card of cardsWithDueDates) {
      const dueDate = card.dueDate!;

      // Check for 1h before reminder
      const oneHourBefore = new Date(dueDate.getTime() - 60 * 60 * 1000);
      const reminder1h = card.reminders.find((r) => r.type === "1h_before");

      if (
        !reminder1h?.sent &&
        now >= oneHourBefore &&
        now < new Date(oneHourBefore.getTime() + 60000) // Within 1 minute window
      ) {
        await sendReminder(
          card.id,
          card.column.board.user.id,
          card.title,
          dueDate,
          "1h_before",
          reminder1h?.id
        );
      }

      // Check for 1d before reminder
      const oneDayBefore = new Date(dueDate.getTime() - 24 * 60 * 60 * 1000);
      const reminder1d = card.reminders.find((r) => r.type === "1d_before");

      if (
        !reminder1d?.sent &&
        now >= oneDayBefore &&
        now < new Date(oneDayBefore.getTime() + 60000) // Within 1 minute window
      ) {
        await sendReminder(
          card.id,
          card.column.board.user.id,
          card.title,
          dueDate,
          "1d_before",
          reminder1d?.id
        );
      }
    }

    console.log(`Reminder check completed at ${new Date().toISOString()}`);
  } catch (error) {
    console.error("Error checking reminders:", error);
  }
}

/**
 * Send a specific reminder
 */
async function sendReminder(
  cardId: string,
  userId: string,
  cardTitle: string,
  dueDate: Date,
  reminderType: "1h_before" | "1d_before",
  reminderId?: string
): Promise<void> {
  try {
    // Send notification
    await NotificationService.sendReminderNotification({
      userId,
      cardId,
      cardTitle,
      dueDate,
      reminderType,
    });

    // Mark reminder as sent
    if (reminderId) {
      await prisma.reminder.update({
        where: { id: reminderId },
        data: {
          sent: true,
          sentAt: new Date(),
        },
      });
    }

    console.log(
      `Reminder sent for card ${cardId} (${reminderType}) to user ${userId}`
    );
  } catch (error) {
    console.error(
      `Error sending reminder for card ${cardId}:`,
      error
    );
    throw error;
  }
}

/**
 * Process job from queue
 */
async function processReminderJob(jobData: {
  cardId: string;
  userId: string;
  cardTitle: string;
  dueDate: Date;
  reminderType: "1h_before" | "1d_before";
}): Promise<void> {
  try {
    await NotificationService.sendReminderNotification({
      userId: jobData.userId,
      cardId: jobData.cardId,
      cardTitle: jobData.cardTitle,
      dueDate: new Date(jobData.dueDate),
      reminderType: jobData.reminderType,
    });
  } catch (error) {
    console.error("Error processing reminder job:", error);
    throw error;
  }
}

/**
 * Disconnect Redis client
 */
export async function disconnectReminderProcessor(): Promise<void> {
  try {
    if (redisClient.isOpen) {
      await redisClient.disconnect();
      console.log("Disconnected from Redis");
    }
  } catch (error) {
    console.error("Error disconnecting reminder processor:", error);
  }
}
