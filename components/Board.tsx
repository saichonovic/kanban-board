"use client";

import { useState, useCallback, useMemo } from "react";
import { Column as ColumnType, Card as CardType, Priority } from "@/lib/types";
import { Column } from "./Column";
import { CardModal } from "./CardModal";
import { ThemeToggle } from "./ThemeToggle";
import { Plus, X } from "lucide-react";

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
  const [filterPriorities, setFilterPriorities] = useState<Priority[]>([]);
  const [filterLabels, setFilterLabels] = useState<string[]>([]);

  // Get all unique labels from all cards
  const allLabels = useMemo(() => {
    const labelSet = new Set<string>();
    columns.forEach((col) => {
      col.cards.forEach((card) => {
        if (card.labels) {
          card.labels.forEach((label) => labelSet.add(label));
        }
      });
    });
    return Array.from(labelSet).sort();
  }, [columns]);

  // Filter columns and cards based on active filters
  const filteredColumns = useMemo(() => {
    if (filterPriorities.length === 0 && filterLabels.length === 0) {
      return columns;
    }

    return columns.map((column) => ({
      ...column,
      cards: column.cards.filter((card) => {
        // Check priority filter
        if (filterPriorities.length > 0) {
          const cardPriority = card.priority || "NONE";
          if (!filterPriorities.includes(cardPriority)) {
            return false;
          }
        }

        // Check labels filter (card must have all selected labels)
        if (filterLabels.length > 0) {
          const cardLabels = card.labels || [];
          const hasAllLabels = filterLabels.every((label) =>
            cardLabels.includes(label)
          );
          if (!hasAllLabels) {
            return false;
          }
        }

        return true;
      }),
    }));
  }, [columns, filterPriorities, filterLabels]);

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
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Project Board
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Organize your tasks with drag and drop
            </p>
          </div>
          <ThemeToggle />
        </div>

        {/* Filters Section */}
        <div className="mb-6 p-4 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <div className="flex flex-col gap-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Filter by Priority
              </h3>
              <div className="flex gap-2 flex-wrap">
                {(["HIGH", "MEDIUM", "LOW", "NONE"] as Priority[]).map((priority) => (
                  <button
                    key={priority}
                    onClick={() => {
                      setFilterPriorities((prev) =>
                        prev.includes(priority)
                          ? prev.filter((p) => p !== priority)
                          : [...prev, priority]
                      );
                    }}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-smooth ${
                      filterPriorities.includes(priority)
                        ? priority === "HIGH"
                          ? "bg-red-500 dark:bg-red-600 text-white"
                          : priority === "MEDIUM"
                          ? "bg-yellow-500 dark:bg-yellow-600 text-white"
                          : priority === "LOW"
                          ? "bg-blue-500 dark:bg-blue-600 text-white"
                          : "bg-gray-500 dark:bg-gray-600 text-white"
                        : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
                    }`}
                  >
                    {priority}
                  </button>
                ))}
              </div>
            </div>

            {allLabels.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Filter by Labels
                </h3>
                <div className="flex gap-2 flex-wrap">
                  {allLabels.map((label) => (
                    <button
                      key={label}
                      onClick={() => {
                        setFilterLabels((prev) =>
                          prev.includes(label)
                            ? prev.filter((l) => l !== label)
                            : [...prev, label]
                        );
                      }}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-smooth ${
                        filterLabels.includes(label)
                          ? "bg-primary-500 dark:bg-primary-600 text-white"
                          : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Clear Filters Button */}
            {(filterPriorities.length > 0 || filterLabels.length > 0) && (
              <button
                onClick={() => {
                  setFilterPriorities([]);
                  setFilterLabels([]);
                }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium
                           bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300
                           border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600
                           transition-smooth w-fit"
              >
                <X size={14} />
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Columns Container */}
        <div
          className="flex gap-6 overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0"
          onDragOver={handleDragOver}
        >
          {filteredColumns.map((column) => (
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
