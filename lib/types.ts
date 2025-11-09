export type Priority = 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';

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
  priority?: Priority;
  labels?: string[];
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
