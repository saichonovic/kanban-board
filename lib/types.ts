export interface Note {
  id: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

export interface Card {
  id: string;
  title: string;
  description?: string;
  notes: Note[];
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

export interface UserSettings {
  theme: "light" | "dark" | "system";
  defaultColumnWidth: number;
  notificationEmail: boolean;
  notificationInApp: boolean;
  emailDigestFrequency: "immediate" | "daily" | "weekly" | "never";
}
