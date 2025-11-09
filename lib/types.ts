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
  deletedAt?: number | null;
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
