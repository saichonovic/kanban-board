"use client";

import { useState } from "react";
import { Card as CardType } from "@/lib/types";
import { Trash2, GripVertical, MessageSquare, Wand2 } from "lucide-react";
import { truncateText } from "@/lib/utils";
import { Modal } from "./Modal";

interface CardProps {
  card: CardType;
  onDelete: () => void;
  onClick: () => void;
  isDragging?: boolean;
}

export function Card({ card, onDelete, onClick, isDragging }: CardProps) {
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

  return (
    <>
      <div
        onClick={onClick}
        className={`card p-4 cursor-move transition-smooth ${
          isDragging
            ? "opacity-50 shadow-lg"
            : "hover:shadow-md hover:border-primary-300"
        }`}
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-sm font-semibold text-gray-900 flex-1 break-words">
            {truncateText(card.title, 50)}
          </h3>
          <div className="flex gap-1.5 flex-shrink-0">
            <button
              onClick={generatePrompt}
              disabled={isGeneratingPrompt}
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50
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
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50
                         rounded transition-smooth flex-shrink-0"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {card.description && (
          <p className="text-xs text-gray-600 mb-3 line-clamp-2">
            {truncateText(card.description, 80)}
          </p>
        )}

        {card.notes.length > 0 && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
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
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          ) : generatedPrompt ? (
            <>
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {generatedPrompt}
                </p>
              </div>
              <button
                onClick={copyToClipboard}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white
                           rounded-lg transition-smooth font-medium"
              >
                Copy to Clipboard
              </button>
              <p className="text-xs text-gray-500">
                You can paste this prompt into Claude Code to implement this
                feature.
              </p>
            </>
          ) : null}
        </div>
      </Modal>
    </>
  );
}
