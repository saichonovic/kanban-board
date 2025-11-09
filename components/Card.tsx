"use client";

import { useState } from "react";
import { Card as CardType } from "@/lib/types";
import { Trash2, GripVertical, MessageSquare, Wand2, AlertCircle } from "lucide-react";
import { truncateText } from "@/lib/utils";
import { Modal } from "./Modal";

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
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);
  const [showPromptModal, setShowPromptModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatePrompt = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsGeneratingPrompt(true);
    setError(null);

    try {
      const response = await fetch("/api/generate-prompt", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ cardTitle: card.title }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to generate prompt");
      }

      const data = await response.json();
      setGeneratedPrompt(data.prompt);
      setShowPromptModal(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate prompt"
      );
      console.error("Error generating prompt:", err);
    } finally {
      setIsGeneratingPrompt(false);
    }
  };

  const copyToClipboard = () => {
    if (generatedPrompt) {
      navigator.clipboard.writeText(generatedPrompt);
    }
  };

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
          <GripVertical size={16} className="text-gray-400 dark:text-gray-500" />
        </div>

        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex-1 break-words">
            {truncateText(card.title, 50)}
          </h3>
          <div className="flex gap-1.5 flex-shrink-0">
            <button
              onClick={generatePrompt}
              disabled={isGeneratingPrompt}
              className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900
                         rounded transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
              title="Generate AI prompt for this card"
            >
              <Wand2 size={16} />
            </button>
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
        </div>

        {card.description && (
          <p className="text-xs text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
            {truncateText(card.description, 80)}
          </p>
        )}

        {/* Priority and Labels Section */}
        {(card.priority && card.priority !== "NONE") || (card.labels && card.labels.length > 0) ? (
          <div className="flex items-center flex-wrap gap-1.5 mb-2">
            {card.priority && card.priority !== "NONE" && (
              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                card.priority === "HIGH"
                  ? "bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300"
                  : card.priority === "MEDIUM"
                  ? "bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300"
                  : card.priority === "LOW"
                  ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                  : ""
              }`}>
                {card.priority === "HIGH" && <AlertCircle size={12} />}
                {card.priority}
              </span>
            )}
            {card.labels && card.labels.map((label) => (
              <span
                key={label}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                           bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
              >
                {label}
              </span>
            ))}
          </div>
        ) : null}

        {card.notes.length > 0 && (
          <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <MessageSquare size={14} />
            <span>
              {card.notes.length} note{card.notes.length !== 1 ? "s" : ""}
            </span>
          </div>
        )}
      </div>

      <Modal
        isOpen={showPromptModal}
        onClose={() => setShowPromptModal(false)}
        title="Generated AI Prompt"
        size="lg"
      >
        <div className="space-y-4">
          {error ? (
            <div className="p-4 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg">
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            </div>
          ) : generatedPrompt ? (
            <>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {generatedPrompt}
                </p>
              </div>
              <button
                onClick={copyToClipboard}
                className="w-full px-4 py-2 bg-blue-600 dark:bg-blue-700 hover:bg-blue-700 dark:hover:bg-blue-600 text-white
                           rounded-lg transition-smooth font-medium"
              >
                Copy to Clipboard
              </button>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                You can paste this prompt into Claude Code to implement this
                feature.
              </p>
            </>
          ) : null}
        </div>
      </Modal>

      {isDragOverAfter && (
        <div className="h-0.5 bg-primary-500 mt-1 rounded"></div>
      )}
    </>
  );
}
