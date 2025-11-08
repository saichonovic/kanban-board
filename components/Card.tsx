"use client";

import { Card as CardType } from "@/lib/types";
import { Trash2, GripVertical, MessageSquare } from "lucide-react";
import { truncateText } from "@/lib/utils";

interface CardProps {
  card: CardType;
  onDelete: () => void;
  onClick: () => void;
  isDragging?: boolean;
  onDragStart?: (e: React.DragEvent, cardId: string, columnId: string) => void;
  columnId?: string;
  onDragOver?: (e: React.DragEvent, cardId: string, position: "before" | "after") => void;
  isDragOverBefore?: boolean;
  isDragOverAfter?: boolean;
}

export function Card({ card, onDelete, onClick, isDragging, onDragStart, columnId, onDragOver, isDragOverBefore, isDragOverAfter }: CardProps) {
  const handleDragStart = (e: React.DragEvent) => {
    if (onDragStart && columnId) {
      onDragStart(e, card.id, columnId);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (onDragOver && columnId) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const midpoint = rect.top + rect.height / 2;
      const position = e.clientY < midpoint ? "before" : "after";
      onDragOver(e, card.id, position);
    }
  };

  return (
    <>
      {isDragOverBefore && (
        <div className="h-0.5 bg-primary-500 mb-1 rounded"></div>
      )}
      <div
        draggable
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onClick={onClick}
        className={`card p-4 cursor-move transition-smooth group relative ${
          isDragging
            ? "opacity-50 shadow-lg ring-2 ring-primary-500"
            : isDragOverAfter ? "border-b-2 border-primary-500" : "hover:shadow-md hover:border-primary-300"
        }`}
      >
      <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical size={16} className="text-gray-400" />
      </div>

      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="text-sm font-semibold text-gray-900 flex-1 break-words">
          {truncateText(card.title, 50)}
        </h3>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50
                     rounded transition-smooth flex-shrink-0"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {card.description && (
        <p className="text-xs text-gray-600 mb-3 line-clamp-2">
          {truncateText(card.description, 80)}
        </p>
      )}

      {card.notes.length > 0 && (
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <MessageSquare size={14} />
          <span>{card.notes.length} note{card.notes.length !== 1 ? "s" : ""}</span>
        </div>
      )}
      </div>
      {isDragOverAfter && (
        <div className="h-0.5 bg-primary-500 mt-1 rounded"></div>
      )}
    </>
  );
}
