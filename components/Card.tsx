"use client";

import { Card as CardType } from "@/lib/types";
import { Trash2, GripVertical, MessageSquare } from "lucide-react";
import { truncateText } from "@/lib/utils";

interface CardProps {
  card: CardType;
  onDelete: () => void;
  onClick: () => void;
  isDragging?: boolean;
}

export function Card({ card, onDelete, onClick, isDragging }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`card p-4 cursor-move transition-smooth ${
        isDragging
          ? "opacity-50 shadow-lg"
          : "hover:shadow-md hover:border-primary-300"
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex-1 break-words">
          {truncateText(card.title, 50)}
        </h3>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900
                     rounded transition-smooth flex-shrink-0"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {card.description && (
        <p className="text-xs text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
          {truncateText(card.description, 80)}
        </p>
      )}

      {card.notes.length > 0 && (
        <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
          <MessageSquare size={14} />
          <span>{card.notes.length} note{card.notes.length !== 1 ? "s" : ""}</span>
        </div>
      )}
    </div>
  );
}
