"use client";

import { useState, useCallback, useMemo } from "react";
import { Column as ColumnType, Card as CardType, FilterCriteria } from "@/lib/types";
import { Column } from "./Column";
import { CardModal } from "./CardModal";
import { ThemeToggle } from "./ThemeToggle";
import { FilterSearchBar } from "./FilterSearchBar";
import { FilterChips } from "./FilterChips";
import { FilterPanel } from "./FilterPanel";
import { SavedFiltersDropdown } from "./SavedFiltersDropdown";
import { useFilterContext } from "@/hooks/useFilterContext";
import { filterCards } from "@/lib/filter";
import { Plus, Filter } from "lucide-react";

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

  // Filter state
  const {
    filterState,
    addFilter,
    removeFilter,
    clearFilters,
    setOperator,
    toggleFilterPanel,
    closeFilterPanel,
    getFilterGroup,
  } = useFilterContext();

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

  // Apply filters to columns
  const filteredColumns = useMemo(() => {
    const filterGroup = getFilterGroup();
    if (!filterGroup) {
      return columns;
    }

    // Filter cards in each column
    return columns.map((column) => ({
      ...column,
      cards: filterCards(column.cards, filterGroup),
    }));
  }, [columns, getFilterGroup]);

  // Count total filtered cards
  const totalFilteredCards = useMemo(() => {
    return filteredColumns.reduce((sum, col) => sum + col.cards.length, 0);
  }, [filteredColumns]);

  const totalCards = useMemo(() => {
    return columns.reduce((sum, col) => sum + col.cards.length, 0);
  }, [columns]);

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
              {totalCards > 0 && (
                <span className="ml-2 text-sm">
                  ({totalFilteredCards} of {totalCards} cards)
                </span>
              )}
            </p>
          </div>
          <ThemeToggle />
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="flex-1 min-w-0">
              <FilterSearchBar
                onSearch={(term) => {
                  // Clear existing text filters and add new one
                  const newFilters = filterState.activeFilters.filter(
                    (f) => f.type !== 'text'
                  );
                  if (term.trim()) {
                    newFilters.push({
                      type: 'text' as const,
                      searchTerm: term,
                      searchFields: ['title', 'description', 'notes'],
                    });
                  }
                  // Update state by removing all text filters and adding new one
                  filterState.activeFilters
                    .filter((f) => f.type === 'text')
                    .forEach((_, i) => removeFilter(i));
                  if (term.trim()) {
                    addFilter({
                      type: 'text',
                      searchTerm: term,
                      searchFields: ['title', 'description', 'notes'],
                    });
                  }
                }}
              />
            </div>
            <button
              onClick={toggleFilterPanel}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors whitespace-nowrap font-medium"
            >
              <Filter className="w-4 h-4" />
              Advanced Filters
            </button>
            {filterState.activeFilters.length > 0 && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors whitespace-nowrap font-medium"
              >
                Clear All
              </button>
            )}
          </div>

          {/* Active Filter Chips */}
          {filterState.activeFilters.length > 0 && (
            <div className="space-y-3">
              {filterState.activeFilters.length > 1 && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Combining with:
                  </span>
                  <div className="flex gap-2">
                    {['AND', 'OR', 'NOT'].map((op) => (
                      <button
                        key={op}
                        onClick={() => setOperator(op as any)}
                        className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                          filterState.operator === op
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                        }`}
                      >
                        {op}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <FilterChips
                filters={filterState.activeFilters}
                onRemove={removeFilter}
              />
            </div>
          )}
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

      {/* Filter Panel Modal */}
      {filterState.isOpen && (
        <FilterPanel
          columns={columns}
          cards={columns.flatMap((col) => col.cards)}
          onAddFilter={addFilter}
          onClose={closeFilterPanel}
        />
      )}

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
