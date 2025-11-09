"use client";

import { useCallback } from "react";
import { Column, Card, Note, BoardState } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { useUndoRedo, type UndoRedoState } from "./useUndoRedo";

const DEFAULT_COLUMNS: Column[] = [
  {
    id: generateId(),
    title: "TODO",
    cards: [],
    order: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: generateId(),
    title: "In Progress",
    cards: [],
    order: 1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: generateId(),
    title: "Completed",
    cards: [],
    order: 2,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

export function useBoardState(initialState: BoardState) {
  const { state, setState, undo, redo, canUndo, canRedo, clearHistory } = useUndoRedo<BoardState>(initialState, 50);

  // Column operations
  const addColumn = useCallback((title: string) => {
    setState((prev) => ({
      ...prev,
      columns: [
        ...prev.columns,
        {
          id: generateId(),
          title,
          cards: [],
          order: prev.columns.length,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      lastUpdated: Date.now(),
    }));
  }, []);

  const updateColumn = useCallback((columnId: string, updates: Partial<Column>) => {
    setState((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === columnId
          ? { ...col, ...updates, updatedAt: Date.now() }
          : col
      ),
      lastUpdated: Date.now(),
    }));
  }, []);

  const deleteColumn = useCallback((columnId: string) => {
    setState((prev) => ({
      ...prev,
      columns: prev.columns.filter((col) => col.id !== columnId),
      lastUpdated: Date.now(),
    }));
  }, []);

  // Card operations
  const addCard = useCallback((columnId: string, title: string, description?: string) => {
    setState((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === columnId
          ? {
              ...col,
              cards: [
                ...col.cards,
                {
                  id: generateId(),
                  title,
                  description,
                  notes: [],
                  createdAt: Date.now(),
                  updatedAt: Date.now(),
                },
              ],
              updatedAt: Date.now(),
            }
          : col
      ),
      lastUpdated: Date.now(),
    }));
  }, []);

  const updateCard = useCallback(
    (columnId: string, cardId: string, updates: Partial<Card>) => {
      setState((prev) => ({
        ...prev,
        columns: prev.columns.map((col) =>
          col.id === columnId
            ? {
                ...col,
                cards: col.cards.map((card) =>
                  card.id === cardId
                    ? { ...card, ...updates, updatedAt: Date.now() }
                    : card
                ),
                updatedAt: Date.now(),
              }
            : col
        ),
        lastUpdated: Date.now(),
      }));
    },
    []
  );

  const deleteCard = useCallback((columnId: string, cardId: string) => {
    setState((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === columnId
          ? {
              ...col,
              cards: col.cards.filter((card) => card.id !== cardId),
              updatedAt: Date.now(),
            }
          : col
      ),
      lastUpdated: Date.now(),
    }));
  }, []);

  const moveCard = useCallback(
    (cardId: string, fromColumnId: string, toColumnId: string, toIndex: number) => {
      setState((prev) => {
        const fromColumn = prev.columns.find((c) => c.id === fromColumnId);
        if (!fromColumn) return prev;

        const cardToMove = fromColumn.cards.find((c) => c.id === cardId);
        if (!cardToMove) return prev;

        return {
          ...prev,
          columns: prev.columns.map((col) => {
            if (col.id === fromColumnId) {
              return {
                ...col,
                cards: col.cards.filter((c) => c.id !== cardId),
                updatedAt: Date.now(),
              };
            }
            if (col.id === toColumnId) {
              const newCards = [...col.cards];
              newCards.splice(toIndex, 0, cardToMove);
              return {
                ...col,
                cards: newCards,
                updatedAt: Date.now(),
              };
            }
            return col;
          }),
          lastUpdated: Date.now(),
        };
      });
    },
    []
  );

  // Note operations
  const addNote = useCallback(
    (columnId: string, cardId: string, content: string) => {
      setState((prev) => ({
        ...prev,
        columns: prev.columns.map((col) =>
          col.id === columnId
            ? {
                ...col,
                cards: col.cards.map((card) =>
                  card.id === cardId
                    ? {
                        ...card,
                        notes: [
                          ...card.notes,
                          {
                            id: generateId(),
                            content,
                            createdAt: Date.now(),
                            updatedAt: Date.now(),
                          },
                        ],
                        updatedAt: Date.now(),
                      }
                    : card
                ),
                updatedAt: Date.now(),
              }
            : col
        ),
        lastUpdated: Date.now(),
      }));
    },
    []
  );

  const updateNote = useCallback(
    (columnId: string, cardId: string, noteId: string, content: string) => {
      setState((prev) => ({
        ...prev,
        columns: prev.columns.map((col) =>
          col.id === columnId
            ? {
                ...col,
                cards: col.cards.map((card) =>
                  card.id === cardId
                    ? {
                        ...card,
                        notes: card.notes.map((note) =>
                          note.id === noteId
                            ? { ...note, content, updatedAt: Date.now() }
                            : note
                        ),
                        updatedAt: Date.now(),
                      }
                    : card
                ),
                updatedAt: Date.now(),
              }
            : col
        ),
        lastUpdated: Date.now(),
      }));
    },
    []
  );

  const deleteNote = useCallback(
    (columnId: string, cardId: string, noteId: string) => {
      setState((prev) => ({
        ...prev,
        columns: prev.columns.map((col) =>
          col.id === columnId
            ? {
                ...col,
                cards: col.cards.map((card) =>
                  card.id === cardId
                    ? {
                        ...card,
                        notes: card.notes.filter((n) => n.id !== noteId),
                        updatedAt: Date.now(),
                      }
                    : card
                ),
                updatedAt: Date.now(),
              }
            : col
        ),
        lastUpdated: Date.now(),
      }));
    },
    []
  );

  return {
    state,
    addColumn,
    updateColumn,
    deleteColumn,
    addCard,
    updateCard,
    deleteCard,
    moveCard,
    addNote,
    updateNote,
    deleteNote,
    undo,
    redo,
    canUndo,
    canRedo,
    clearHistory,
  };
}
