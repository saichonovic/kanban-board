export interface Note {
  id: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

export interface Reminder {
  id: string;
  type: string;
  sent: boolean;
  sentAt?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Card {
  id: string;
  title: string;
  description?: string;
  dueDate?: string | null;
  notes: Note[];
  reminders?: Reminder[];
  createdAt: number;
  updatedAt: number;
}

export interface Column {
  id: string;
  title: string;
  cards: Card[];
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface BoardState {
  columns: Column[];
  lastUpdated: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  readAt?: string;
  cardId?: string;
  createdAt: string;
  updatedAt: string;
  card?: {
    id: string;
    title: string;
  };
}

export interface NotificationPreference {
  id: string;
  emailNotifications: boolean;
  inAppNotifications: boolean;
  reminderTimings: string;
  createdAt: string;
  updatedAt: string;
}
