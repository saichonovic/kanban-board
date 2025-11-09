"use client";

import { useState } from "react";
import { Card as CardType } from "@/lib/types";
import { Modal } from "./Modal";
import { NotesList } from "./NotesList";
import { formatDate } from "@/lib/utils";
import { PriorityDropdown } from "./PriorityDropdown";
import { LabelsMultiSelect } from "./LabelsMultiSelect";

interface CardModalProps {
  isOpen: boolean;
  card: CardType | null;
  onClose: () => void;
  onUpdateCard: (updates: Partial<CardType>) => void;
  onAddNote: (content: string) => void;
  onUpdateNote: (noteId: string, content: string) => void;
  onDeleteNote: (noteId: string) => void;
}

export function CardModal({
  isOpen,
  card,
  onClose,
  onUpdateCard,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}: CardModalProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(card?.title || "");
  const [editedDescription, setEditedDescription] = useState(
    card?.description || ""
  );

  if (!card) return null;

  const handleSaveTitle = () => {
    if (editedTitle.trim()) {
      onUpdateCard({ title: editedTitle });
      setIsEditingTitle(false);
    }
  };

  const handleSaveDescription = () => {
    onUpdateCard({ description: editedDescription });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Card Details" size="lg">
      <div className="space-y-6">
        {/* Card Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Title
          </label>
          {isEditingTitle ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="input-field flex-1"
                autoFocus
              />
              <button
                onClick={handleSaveTitle}
                className="btn-primary"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setIsEditingTitle(false);
                  setEditedTitle(card.title);
                }}
                className="btn-ghost"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div
              onClick={() => {
                setIsEditingTitle(true);
                setEditedTitle(card.title);
              }}
              className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 cursor-pointer
                         hover:bg-gray-100 dark:hover:bg-gray-600 transition-smooth"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {card.title}
              </h3>
            </div>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Description
          </label>
          <textarea
            value={editedDescription}
            onChange={(e) => setEditedDescription(e.target.value)}
            onBlur={handleSaveDescription}
            placeholder="Add a description..."
            className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg
                       bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                       focus:outline-none focus:ring-2 focus:ring-primary-500
                       resize-none transition-smooth"
            rows={3}
          />
        </div>

        {/* Priority */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Priority
          </label>
          <PriorityDropdown
            value={card.priority || "NONE"}
            onChange={(priority) => onUpdateCard({ priority })}
          />
        </div>

        {/* Labels */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Labels
          </label>
          <LabelsMultiSelect
            value={card.labels || []}
            onChange={(labels) => onUpdateCard({ labels })}
          />
        </div>

        {/* Metadata */}
        <div className="grid grid-cols-2 gap-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Created
            </p>
            <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
              {formatDate(card.createdAt)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Updated
            </p>
            <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
              {formatDate(card.updatedAt)}
            </p>
          </div>
        </div>

        {/* Notes Section */}
        <div>
          <NotesList
            notes={card.notes}
            onAddNote={onAddNote}
            onUpdateNote={onUpdateNote}
            onDeleteNote={onDeleteNote}
          />
        </div>
      </div>
    </Modal>
  );
}
