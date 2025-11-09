"use client";

import { useState, useCallback, useEffect } from "react";
import { Column as ColumnType, Card as CardType } from "@/lib/types";
import { Column } from "./Column";
import { CardModal } from "./CardModal";
import { ThemeToggle } from "./ThemeToggle";
import { Plus, Undo2, Redo2 } from "lucide-react";

interface BoardProps {
  columns: ColumnType[];
  onAddColumn: (title: string) => void;
  onUpdateColumn: (columnId: string, updates: Partial<ColumnType>) => void;
  onDeleteColumn: (columnId: string) => void;
  onAddCard: (columnId: string, title: string, description?: string) => void;
  onUpdateCard: (columnId: string, cardId: string, updates: Partial<CardType>) => void;
  onDeleteCard: (columnId: string, cardId: string) => void;
  onMoveCard: (cardId: string, fromColumnId: string, toColumnId: string, toIndex: number) => void;
  onAddNote: (columnId: string, cardId: string, content: string) => void;
  onUpdateNote: (columnId: string, cardId: string, noteId: string, content: string) => void;
  onDeleteNote: (columnId: string, cardId: string, noteId: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export function Board({
  columns,
  onAddColumn,
  onUpdateColumn,
  onDeleteColumn,
  onAddCard,
  onUpdateCard,
  onDeleteCard,
  onMoveCard,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}: BoardProps) {
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState("");
  const [selectedCard, setSelectedCard] = useState<CardType | null>(null);
  const [selectedCardColumnId, setSelectedCardColumnId] = useState<string | null>(null);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [draggedFromColumnId, setDraggedFromColumnId] = useState<string | null>(null);
  const [dragOverColumnId, setDragOverColumnId] = useState<string | null>(null);
  const [dragOverCardId, setDragOverCardId] = useState<string | null>(null);
  const [dropPosition, setDropPosition] = useState<"before" | "after">("after");

  // Keyboard shortcuts: Ctrl+Z for undo, Ctrl+Y or Ctrl+Shift+Z for redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if the key event is from an input field or textarea
      const target = e.target as HTMLElement;
      const isInput =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement;

      // Only handle shortcuts when not typing in an input
      if (!isInput) {
        // Ctrl+Z (Cmd+Z on Mac) for undo
        if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
          e.preventDefault();
          if (canUndo) {
            onUndo();
          }
        }

        // Ctrl+Y or Ctrl+Shift+Z (Cmd+Shift+Z on Mac) for redo
        if (
          (e.ctrlKey || e.metaKey) &&
          (e.key === "y" || (e.key === "z" && e.shiftKey))
        ) {
          e.preventDefault();
          if (canRedo) {
            onRedo();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canUndo, canRedo, onUndo, onRedo]);

  const handleAddColumn = () => {
    if (newColumnTitle.trim()) {
      onAddColumn(newColumnTitle);
      setNewColumnTitle("");
      setIsAddingColumn(false);
    }
  };

  const handleCardDragStart = useCallback(
    (e: React.DragEvent, cardId: string, columnId: string) => {
      setDraggedCardId(cardId);
      setDraggedFromColumnId(columnId);
      e.dataTransfer.effectAllowed = "move";
    },
    []
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const handleColumnDragOver = useCallback((columnId: string) => {
    setDragOverColumnId(columnId);
  }, []);

  const handleColumnDragLeave = useCallback(() => {
    setDragOverColumnId(null);
  }, []);

  const handleCardDragOver = useCallback(
    (e: React.DragEvent, cardId: string, position: "before" | "after") => {
      setDragOverCardId(cardId);
      setDropPosition(position);
    },
    []
  );

  const handleCardDrop = useCallback(
    (e: React.DragEvent, toColumnId: string) => {
      e.preventDefault();

      if (!draggedCardId || !draggedFromColumnId) return;

      const fromColumn = columns.find((c) => c.id === draggedFromColumnId);
      if (!fromColumn) return;

      const draggedCard = fromColumn.cards.find((c) => c.id === draggedCardId);
      if (!draggedCard) return;

      const toColumn = columns.find((c) => c.id === toColumnId);
      if (!toColumn) return;

      // Calculate drop index based on drag over card and position
      let dropIndex = toColumn.cards.length;

      if (dragOverCardId) {
        const overCardIndex = toColumn.cards.findIndex((c) => c.id === dragOverCardId);
        if (overCardIndex !== -1) {
          dropIndex = dropPosition === "before" ? overCardIndex : overCardIndex + 1;
        }
      }

      onMoveCard(draggedCardId, draggedFromColumnId, toColumnId, dropIndex);

      setDraggedCardId(null);
      setDraggedFromColumnId(null);
      setDragOverColumnId(null);
      setDragOverCardId(null);
    },
    [columns, draggedCardId, draggedFromColumnId, dragOverCardId, dropPosition, onMoveCard]
  );

  const handleUpdateCard = useCallback(
    (updates: Partial<CardType>) => {
      if (selectedCard && selectedCardColumnId) {
        onUpdateCard(selectedCardColumnId, selectedCard.id, updates);
        setSelectedCard({ ...selectedCard, ...updates });
      }
    },
    [selectedCard, selectedCardColumnId, onUpdateCard]
  );

  const handleAddNote = useCallback(
    (content: string) => {
      if (selectedCard && selectedCardColumnId) {
        onAddNote(selectedCardColumnId, selectedCard.id, content);
      }
    },
    [selectedCard, selectedCardColumnId, onAddNote]
  );

  const handleUpdateNote = useCallback(
    (noteId: string, content: string) => {
      if (selectedCard && selectedCardColumnId) {
        onUpdateNote(selectedCardColumnId, selectedCard.id, noteId, content);
      }
    },
    [selectedCard, selectedCardColumnId, onUpdateNote]
  );

  const handleDeleteNote = useCallback(
    (noteId: string) => {
      if (selectedCard && selectedCardColumnId) {
        onDeleteNote(selectedCardColumnId, selectedCard.id, noteId);
      }
    },
    [selectedCard, selectedCardColumnId, onDeleteNote]
  );

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-full">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Project Board
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Organize your tasks with drag and drop
            </p>
          </div>
          <div className="flex items-center gap-2">
            {/* Undo/Redo Buttons */}
            <div className="flex gap-1 bg-white dark:bg-gray-800 rounded-lg p-1 border border-gray-200 dark:border-gray-700 shadow-soft">
              <button
                onClick={onUndo}
                disabled={!canUndo}
                title="Undo (Ctrl+Z)"
                className="p-2 rounded-md transition-smooth
                           hover:bg-gray-100 dark:hover:bg-gray-700
                           disabled:opacity-50 disabled:cursor-not-allowed
                           disabled:hover:bg-transparent dark:disabled:hover:bg-transparent"
              >
                <Undo2
                  size={20}
                  className="text-gray-700 dark:text-gray-300"
                />
              </button>
              <button
                onClick={onRedo}
                disabled={!canRedo}
                title="Redo (Ctrl+Y)"
                className="p-2 rounded-md transition-smooth
                           hover:bg-gray-100 dark:hover:bg-gray-700
                           disabled:opacity-50 disabled:cursor-not-allowed
                           disabled:hover:bg-transparent dark:disabled:hover:bg-transparent"
              >
                <Redo2
                  size={20}
                  className="text-gray-700 dark:text-gray-300"
                />
              </button>
            </div>
            <ThemeToggle />
          </div>
        </div>

        {/* Columns Container */}
        <div
          className="flex gap-6 overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0"
          onDragOver={handleDragOver}
        >
          {columns.map((column) => (
            <div
              key={column.id}
              onDragOver={() => handleColumnDragOver(column.id)}
              onDragLeave={handleColumnDragLeave}
              onDrop={(e) => handleCardDrop(e, column.id)}
              className="transition-smooth"
            >
              <Column
                column={column}
                onAddCard={(title, description) =>
                  onAddCard(column.id, title, description)
                }
                onDeleteCard={(cardId) => onDeleteCard(column.id, cardId)}
                onUpdateColumn={(updates) =>
                  onUpdateColumn(column.id, updates)
                }
                onDeleteColumn={() => onDeleteColumn(column.id)}
                onCardClick={(card) => {
                  setSelectedCard(card);
                  setSelectedCardColumnId(column.id);
                }}
                isDraggingOver={dragOverColumnId === column.id}
                draggedCardId={draggedCardId || undefined}
                onCardDragStart={handleCardDragStart}
                onCardDragOver={handleCardDragOver}
                dragOverCardId={dragOverCardId || undefined}
                dropPosition={dropPosition}
              />
            </div>
          ))}

          {/* Add Column Button */}
          <div className="flex-shrink-0 w-full sm:w-96">
            {isAddingColumn ? (
              <div className="p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-soft">
                <input
                  type="text"
                  value={newColumnTitle}
                  onChange={(e) => setNewColumnTitle(e.target.value)}
                  placeholder="Column name..."
                  className="input-field mb-3"
                  autoFocus
                  onKeyPress={(e) => {
                    if (e.key === "Enter") handleAddColumn();
                  }}
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleAddColumn}
                    className="btn-primary flex-1"
                  >
                    Create
                  </button>
                  <button
                    onClick={() => {
                      setIsAddingColumn(false);
                      setNewColumnTitle("");
                    }}
                    className="btn-ghost flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsAddingColumn(true)}
                className="w-full h-full min-h-32 flex items-center justify-center
                           rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600
                           text-gray-600 dark:text-gray-400 hover:border-primary-400 dark:hover:border-primary-500
                           hover:text-primary-600 dark:hover:text-primary-400
                           transition-smooth font-medium"
              >
                <Plus size={24} className="mr-2" />
                Add Column
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Card Modal */}
      {selectedCard && (
        <CardModal
          isOpen={!!selectedCard}
          card={selectedCard}
          onClose={() => {
            setSelectedCard(null);
            setSelectedCardColumnId(null);
          }}
          onUpdateCard={handleUpdateCard}
          onAddNote={handleAddNote}
          onUpdateNote={handleUpdateNote}
          onDeleteNote={handleDeleteNote}
        />
      )}
    </div>
  );
}
