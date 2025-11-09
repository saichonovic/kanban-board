"use client";

import { useState } from "react";
import { Column as ColumnType, Card as CardType } from "@/lib/types";
import { Card } from "./Card";
import { Plus, Trash2, Edit2, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ColumnProps {
  column: ColumnType;
  onAddCard: (title: string, description?: string) => void;
  onDeleteCard: (cardId: string) => void;
  onUpdateColumn: (updates: Partial<ColumnType>) => void;
  onDeleteColumn: () => void;
  onCardClick: (card: CardType) => void;
  isDraggingOver?: boolean;
  draggedCardId?: string;
  onCardDragStart?: (e: React.DragEvent, cardId: string, columnId: string) => void;
  onCardDragOver?: (e: React.DragEvent, cardId: string, position: "before" | "after") => void;
  dragOverCardId?: string;
  dropPosition?: "before" | "after";
  columnWidth?: number;
}

export function Column({
  column,
  onAddCard,
  onDeleteCard,
  onUpdateColumn,
  onDeleteColumn,
  onCardClick,
  isDraggingOver,
  draggedCardId,
  onCardDragStart,
  onCardDragOver,
  dragOverCardId,
  dropPosition,
  columnWidth = 384,
}: ColumnProps) {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState("");
  const [newCardDescription, setNewCardDescription] = useState("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(column.title);

  const handleAddCard = () => {
    if (newCardTitle.trim()) {
      onAddCard(newCardTitle, newCardDescription);
      setNewCardTitle("");
      setNewCardDescription("");
      setIsAddingCard(false);
    }
  };

  const handleSaveTitle = () => {
    if (editedTitle.trim()) {
      onUpdateColumn({ title: editedTitle });
      setIsEditingTitle(false);
    }
  };

  return (
    <div
      className="flex-shrink-0 flex flex-col max-h-[calc(100vh-120px)]"
      style={{ width: `${columnWidth}px` }}
    >
      {/* Column Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          {isEditingTitle ? (
            <div className="flex gap-2 flex-1">
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="input-field flex-1 text-sm"
                autoFocus
              />
              <button
                onClick={handleSaveTitle}
                className="p-1.5 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900 rounded transition-smooth"
              >
                <Check size={18} />
              </button>
              <button
                onClick={() => {
                  setIsEditingTitle(false);
                  setEditedTitle(column.title);
                }}
                className="p-1.5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-smooth"
              >
                <X size={18} />
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {column.title}
              </h2>
              <div className="flex gap-1">
                <button
                  onClick={() => setIsEditingTitle(true)}
                  className="p-1.5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded
                             transition-smooth"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={onDeleteColumn}
                  className="p-1.5 text-gray-500 dark:text-gray-400 hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-400
                             rounded transition-smooth"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Card Count */}
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {column.cards.length} card{column.cards.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Cards Container */}
      <div
        className={cn(
          "flex-1 overflow-y-auto space-y-3 p-4 rounded-lg",
          "bg-gray-50 dark:bg-gray-900 border-2 border-dashed",
          isDraggingOver
            ? "border-primary-400 bg-primary-50 dark:bg-primary-950 dark:border-primary-600"
            : "border-gray-200 dark:border-gray-700"
        )}
      >
        {column.cards.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-gray-400 dark:text-gray-500">
            <p className="text-sm">No cards yet</p>
          </div>
        ) : (
          column.cards.map((card) => (
            <Card
              key={card.id}
              card={card}
              columnId={column.id}
              onDelete={() => onDeleteCard(card.id)}
              onClick={() => onCardClick(card)}
              isDragging={draggedCardId === card.id}
              onDragStart={onCardDragStart}
              onDragOver={onCardDragOver}
              isDragOverBefore={dragOverCardId === card.id && dropPosition === "before"}
              isDragOverAfter={dragOverCardId === card.id && dropPosition === "after"}
            />
          ))
        )}
      </div>

      {/* Add Card Button/Form */}
      <div className="mt-4">
        {isAddingCard ? (
          <div className="space-y-2 p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
            <input
              type="text"
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              placeholder="Card title..."
              className="input-field text-sm"
              autoFocus
              onKeyPress={(e) => {
                if (e.key === "Enter") handleAddCard();
              }}
            />
            <textarea
              value={newCardDescription}
              onChange={(e) => setNewCardDescription(e.target.value)}
              placeholder="Add description (optional)..."
              className="input-field text-sm resize-none"
              rows={2}
            />
            <div className="flex gap-2">
              <button
                onClick={handleAddCard}
                className="btn-primary flex-1 text-sm"
              >
                Add
              </button>
              <button
                onClick={() => {
                  setIsAddingCard(false);
                  setNewCardTitle("");
                  setNewCardDescription("");
                }}
                className="btn-ghost flex-1 text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsAddingCard(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3
                       rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700
                       transition-smooth font-medium text-sm"
          >
            <Plus size={18} />
            Add Card
          </button>
        )}
      </div>
    </div>
  );
}
