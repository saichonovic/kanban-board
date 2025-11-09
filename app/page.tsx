"use client";

import { useEffect, useState } from "react";
import { Board } from "@/components/Board";
import { useBoardState } from "@/hooks/useBoardState";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { BoardState } from "@/lib/types";
import { Column as ColumnType } from "@/lib/types";

const DEFAULT_STATE: BoardState = {
  columns: [
    {
      id: "col-1",
      title: "TODO",
      cards: [],
      order: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: "col-2",
      title: "In Progress",
      cards: [],
      order: 1,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: "col-3",
      title: "Completed",
      cards: [],
      order: 2,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
  ],
  lastUpdated: Date.now(),
};

export default function Home() {
  const [boardData, setBoardData, isLoaded] = useLocalStorage<BoardState>(
    "kanban-board-state",
    DEFAULT_STATE
  );
  const {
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
  } = useBoardState(boardData);

  // Sync state to localStorage whenever it changes
  useEffect(() => {
    if (isLoaded) {
      setBoardData(state);
    }
  }, [state, setBoardData, isLoaded]);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full
                          bg-primary-100 mb-4 animate-pulse">
            <div className="w-8 h-8 rounded-full border-2 border-primary-500 border-t-transparent
                            animate-spin" />
          </div>
          <p className="text-gray-600 font-medium">Loading your board...</p>
        </div>
      </div>
    );
  }

  return (
    <Board
      columns={state.columns}
      onAddColumn={addColumn}
      onUpdateColumn={updateColumn}
      onDeleteColumn={deleteColumn}
      onAddCard={addCard}
      onUpdateCard={updateCard}
      onDeleteCard={deleteCard}
      onMoveCard={moveCard}
      onAddNote={addNote}
      onUpdateNote={updateNote}
      onDeleteNote={deleteNote}
      onUndo={undo}
      onRedo={redo}
      canUndo={canUndo}
      canRedo={canRedo}
    />
  );
}
