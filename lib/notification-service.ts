import { PrismaClient } from "@prisma/client";
import { EmailService } from "./email-service";

const prisma = new PrismaClient();

export interface ReminderNotificationPayload {
  userId: string;
  cardId: string;
  cardTitle: string;
  dueDate: Date;
  reminderType: "1h_before" | "1d_before";
}

/**
 * NotificationService - Handles all notification logic
 * Supports both email and in-app notifications
 */
export class NotificationService {
  /**
   * Send reminder notification via email and in-app
   */
  static async sendReminderNotification(
    payload: ReminderNotificationPayload
  ): Promise<void> {
    try {
      // Get user details
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        include: { notificationPreferences: true },
      });

      if (!user) {
        console.error(`User not found: ${payload.userId}`);
        return;
      }

      const prefs = user.notificationPreferences || {
        emailNotifications: true,
        inAppNotifications: true,
      };

      // Create in-app notification if enabled
      if (prefs.inAppNotifications) {
        await this.createInAppNotification({
          userId: payload.userId,
          cardId: payload.cardId,
          title: "Task Due Date Reminder",
          message: `Your task "${payload.cardTitle}" is due ${this.getReminderMessage(payload.reminderType)}`,
          type: "due_date_reminder",
        });
      }

      // Send email notification if enabled
      if (prefs.emailNotifications) {
        await this.sendEmailNotification({
          email: user.email,
          username: user.username,
          cardTitle: payload.cardTitle,
          dueDate: payload.dueDate,
          reminderType: payload.reminderType,
        });
      }
    } catch (error) {
      console.error("Error sending reminder notification:", error);
      throw error;
    }
  }

  /**
   * Create an in-app notification
   */
  static async createInAppNotification(data: {
    userId: string;
    cardId?: string;
    title: string;
    message: string;
    type: string;
  }): Promise<void> {
    try {
      await prisma.notification.create({
        data: {
          userId: data.userId,
          cardId: data.cardId,
          title: data.title,
          message: data.message,
          type: data.type,
        },
      });
    } catch (error) {
      console.error("Error creating in-app notification:", error);
      throw error;
    }
  }

  /**
   * Send email notification
   */
  static async sendEmailNotification(data: {
    email: string;
    username: string;
    cardTitle: string;
    dueDate: Date;
    reminderType: "1h_before" | "1d_before";
  }): Promise<void> {
    try {
      const reminderMessage = this.getReminderMessage(data.reminderType);
      const emailService = new EmailService();

      await emailService.sendTaskReminderEmail({
        to: data.email,
        username: data.username,
        taskTitle: data.cardTitle,
        dueDate: data.dueDate,
        reminderType: reminderMessage,
      });
    } catch (error) {
      console.error("Error sending email notification:", error);
      throw error;
    }
  }

  /**
   * Get notification preference for a user
   */
  static async getNotificationPreference(userId: string) {
    try {
      let prefs = await prisma.notificationPreference.findUnique({
        where: { userId },
      });

      // Create default preferences if not found
      if (!prefs) {
        prefs = await prisma.notificationPreference.create({
          data: {
            userId,
            emailNotifications: true,
            inAppNotifications: true,
            reminderTimings: "1h,1d",
          },
        });
      }

      return prefs;
    } catch (error) {
      console.error("Error getting notification preference:", error);
      throw error;
    }
  }

  /**
   * Update notification preference for a user
   */
  static async updateNotificationPreference(
    userId: string,
    data: {
      emailNotifications?: boolean;
      inAppNotifications?: boolean;
      reminderTimings?: string;
    }
  ) {
    try {
      const prefs = await prisma.notificationPreference.upsert({
        where: { userId },
        update: data,
        create: {
          userId,
          ...data,
          emailNotifications:
            data.emailNotifications !== undefined
              ? data.emailNotifications
              : true,
          inAppNotifications:
            data.inAppNotifications !== undefined
              ? data.inAppNotifications
              : true,
          reminderTimings: data.reminderTimings || "1h,1d",
        },
      });

      return prefs;
    } catch (error) {
      console.error("Error updating notification preference:", error);
      throw error;
    }
  }

  /**
   * Get all unread notifications for a user
   */
  static async getUnreadNotifications(userId: string) {
    try {
      return await prisma.notification.findMany({
        where: {
          userId,
          read: false,
        },
        orderBy: {
          createdAt: "desc",
        },
      });
    } catch (error) {
      console.error("Error getting unread notifications:", error);
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string) {
    try {
      return await prisma.notification.update({
        where: { id: notificationId },
        data: {
          read: true,
          readAt: new Date(),
        },
      });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      throw error;
    }
  }

  /**
   * Helper: Get human-readable reminder message
   */
  private static getReminderMessage(
    reminderType: "1h_before" | "1d_before"
  ): string {
    switch (reminderType) {
      case "1h_before":
        return "in 1 hour";
      case "1d_before":
        return "in 1 day";
      default:
        return "soon";
    }
  }
}
