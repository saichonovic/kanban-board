"use client";

import { useEffect, useState } from "react";
import { Card as CardType } from "@/lib/types";
import { Modal } from "./Modal";
import { RotateCcw, Calendar, AlertCircle } from "lucide-react";
import { truncateText } from "@/lib/utils";

interface CardWithColumn extends CardType {
  column?: {
    id: string;
    title: string;
    board: {
      id: string;
      name: string;
    };
  };
  deletedAt?: number | null;
}

interface DeletedCardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  boardId?: string;
  onCardRestored?: () => void;
}

export function DeletedCardsModal({
  isOpen,
  onClose,
  boardId,
  onCardRestored,
}: DeletedCardsModalProps) {
  const [deletedCards, setDeletedCards] = useState<CardWithColumn[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [restoringCardId, setRestoringCardId] = useState<string | null>(null);
  const [confirmingCardId, setConfirmingCardId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchDeletedCards();
      // Clear messages when opening
      setError(null);
      setSuccessMessage(null);
    }
  }, [isOpen]);

  const fetchDeletedCards = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/deleted-cards");
      if (!response.ok) {
        throw new Error("Failed to fetch deleted cards");
      }
      const data = await response.json();
      // Filter by board ID if provided
      const filtered = boardId
        ? data.cards.filter(
            (card: CardWithColumn) =>
              card.column?.board?.id === boardId
          )
        : data.cards;
      setDeletedCards(filtered);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch deleted cards"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreClick = (cardId: string) => {
    setConfirmingCardId(cardId);
  };

  const handleConfirmRestore = async (cardId: string) => {
    setRestoringCardId(cardId);
    setConfirmingCardId(null);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`/api/cards/${cardId}/restore`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        if (
          response.status === 400 &&
          data.code === "COLUMN_NOT_FOUND"
        ) {
          setError(
            `Cannot restore this card: ${data.error}. The original column has been deleted.`
          );
        } else {
          throw new Error(data.error || "Failed to restore card");
        }
      } else {
        setSuccessMessage(`Card "${data.card.title}" has been restored!`);
        setDeletedCards((cards) =>
          cards.filter((card) => card.id !== cardId)
        );
        // Notify parent component
        onCardRestored?.();

        // Clear success message after 3 seconds
        setTimeout(() => setSuccessMessage(null), 3000);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to restore card"
      );
    } finally {
      setRestoringCardId(null);
    }
  };

  const formatDeletedTime = (timestamp?: number | null) => {
    if (!timestamp) return "Unknown time";
    const date = new Date(timestamp);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Deleted Cards"
      size="lg"
    >
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex gap-2">
              <AlertCircle size={18} className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <p className="text-sm text-green-700 dark:text-green-300">
              ✓ {successMessage}
            </p>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-gray-500 dark:text-gray-400">
              Loading deleted cards...
            </p>
          </div>
        ) : deletedCards.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-gray-500 dark:text-gray-400">
              No deleted cards found.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {deletedCards.map((card) => (
              <div
                key={card.id}
                className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 dark:text-gray-100 break-words">
                      {truncateText(card.title, 50)}
                    </h3>
                    {card.column && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        From: <span className="font-medium">{card.column.title}</span> in{" "}
                        <span className="font-medium">
                          {card.column.board.name}
                        </span>
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleRestoreClick(card.id)}
                    disabled={restoringCardId === card.id || loading}
                    className="flex-shrink-0 px-3 py-1.5 bg-blue-600 dark:bg-blue-700 hover:bg-blue-700 dark:hover:bg-blue-600
                               text-white text-xs font-medium rounded-lg transition-smooth
                               disabled:opacity-50 disabled:cursor-not-allowed
                               flex items-center gap-1.5"
                  >
                    <RotateCcw size={14} />
                    {restoringCardId === card.id ? "Restoring..." : "Restore"}
                  </button>
                </div>

                {card.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-2 line-clamp-2">
                    {truncateText(card.description, 100)}
                  </p>
                )}

                <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                  <Calendar size={12} />
                  <span>
                    Deleted: {formatDeletedTime(card.deletedAt)}
                  </span>
                </div>

                {/* Confirmation Dialog */}
                {confirmingCardId === card.id && (
                  <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                    <p className="text-sm text-yellow-800 dark:text-yellow-300 mb-3">
                      Are you sure you want to restore "{truncateText(card.title, 30)}"?
                      {!card.column && (
                        <span className="block mt-1 text-yellow-700 dark:text-yellow-400">
                          ⚠️ Warning: The original column may no longer exist.
                        </span>
                      )}
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          handleConfirmRestore(card.id)
                        }
                        className="px-3 py-1.5 bg-yellow-600 dark:bg-yellow-700 hover:bg-yellow-700 dark:hover:bg-yellow-600
                                   text-white text-xs font-medium rounded-lg transition-smooth"
                      >
                        Yes, Restore
                      </button>
                      <button
                        onClick={() => setConfirmingCardId(null)}
                        className="px-3 py-1.5 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500
                                   text-gray-900 dark:text-white text-xs font-medium rounded-lg transition-smooth"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
