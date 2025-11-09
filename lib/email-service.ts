import nodemailer, { Transporter } from "nodemailer";

export interface TaskReminderEmailData {
  to: string;
  username: string;
  taskTitle: string;
  dueDate: Date;
  reminderType: string;
}

/**
 * EmailService - Handles sending emails via SMTP
 * Configured for local development with Gmail SMTP or local SMTP relay
 */
export class EmailService {
  private transporter: Transporter;

  constructor() {
    // For development: Use Gmail SMTP relay or local test account
    // In production, replace with your own email service (SendGrid, AWS SES, etc.)
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "localhost",
      port: parseInt(process.env.SMTP_PORT || "1025"),
      secure: process.env.SMTP_SECURE === "true" || false,
      auth:
        process.env.SMTP_USER && process.env.SMTP_PASSWORD
          ? {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASSWORD,
            }
          : undefined,
    });
  }

  /**
   * Send task reminder email
   */
  async sendTaskReminderEmail(data: TaskReminderEmailData): Promise<void> {
    try {
      const formattedDate = data.dueDate.toLocaleString();

      const htmlContent = this.getTaskReminderEmailTemplate({
        username: data.username,
        taskTitle: data.taskTitle,
        dueDate: formattedDate,
        reminderType: data.reminderType,
      });

      const mailOptions = {
        from: process.env.EMAIL_FROM || "noreply@kanban-board.local",
        to: data.to,
        subject: `Kanban Board: Task Reminder - "${data.taskTitle}"`,
        html: htmlContent,
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Task reminder email sent to ${data.to}`);
    } catch (error) {
      console.error("Error sending task reminder email:", error);
      throw error;
    }
  }

  /**
   * Send welcome email to new user
   */
  async sendWelcomeEmail(email: string, username: string): Promise<void> {
    try {
      const htmlContent = this.getWelcomeEmailTemplate(username);

      const mailOptions = {
        from: process.env.EMAIL_FROM || "noreply@kanban-board.local",
        to: email,
        subject: "Welcome to Kanban Board!",
        html: htmlContent,
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Welcome email sent to ${email}`);
    } catch (error) {
      console.error("Error sending welcome email:", error);
      throw error;
    }
  }

  /**
   * Email template for task reminders
   */
  private getTaskReminderEmailTemplate(data: {
    username: string;
    taskTitle: string;
    dueDate: string;
    reminderType: string;
  }): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #6366f1; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
            .content { background-color: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
            .task-box { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #6366f1; border-radius: 4px; }
            .button { display: inline-block; background-color: #6366f1; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; margin-top: 15px; }
            .footer { color: #666; font-size: 12px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Task Reminder</h1>
            </div>
            <div class="content">
              <p>Hi ${data.username},</p>

              <p>This is a reminder that one of your tasks is due ${data.reminderType}:</p>

              <div class="task-box">
                <strong>Task:</strong> ${data.taskTitle}<br/>
                <strong>Due Date:</strong> ${data.dueDate}
              </div>

              <p>Don't forget to complete this task on time!</p>

              <a href="${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}" class="button">View Kanban Board</a>

              <div class="footer">
                <p>This is an automated reminder from Kanban Board. You can manage your notification preferences in your account settings.</p>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Email template for welcome emails
   */
  private getWelcomeEmailTemplate(username: string): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #6366f1; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
            .content { background-color: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; background-color: #6366f1; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; margin-top: 15px; }
            .footer { color: #666; font-size: 12px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to Kanban Board!</h1>
            </div>
            <div class="content">
              <p>Hi ${username},</p>

              <p>Welcome to Kanban Board! We're excited to have you on board.</p>

              <p>You can now:</p>
              <ul>
                <li>Create and manage your boards</li>
                <li>Organize your tasks with columns</li>
                <li>Set due dates and get reminders</li>
                <li>Add notes and comments to your tasks</li>
              </ul>

              <a href="${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}" class="button">Get Started</a>

              <div class="footer">
                <p>If you have any questions, feel free to reach out to our support team.</p>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;
  }
}
