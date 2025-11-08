"use client";

import { useState } from "react";
import { Note } from "@/lib/types";
import { Trash2, Edit2, Check, X } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface NotesListProps {
  notes: Note[];
  onAddNote: (content: string) => void;
  onUpdateNote: (noteId: string, content: string) => void;
  onDeleteNote: (noteId: string) => void;
}

export function NotesList({
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}: NotesListProps) {
  const [newNoteContent, setNewNoteContent] = useState("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");

  const handleAddNote = () => {
    if (newNoteContent.trim()) {
      onAddNote(newNoteContent);
      setNewNoteContent("");
    }
  };

  const handleStartEdit = (noteId: string, currentContent: string) => {
    setEditingNoteId(noteId);
    setEditingContent(currentContent);
  };

  const handleSaveEdit = () => {
    if (editingNoteId && editingContent.trim()) {
      onUpdateNote(editingNoteId, editingContent);
      setEditingNoteId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Add Note */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Add a note
        </label>
        <textarea
          value={newNoteContent}
          onChange={(e) => setNewNoteContent(e.target.value)}
          placeholder="Write your note here..."
          className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm
                     bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                     focus:outline-none focus:ring-2 focus:ring-primary-500
                     resize-none transition-smooth"
          rows={3}
        />
        <button
          onClick={handleAddNote}
          disabled={!newNoteContent.trim()}
          className="w-full py-2 px-3 rounded-lg bg-primary-600 text-white font-medium
                     hover:bg-primary-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed
                     transition-smooth"
        >
          Add Note
        </button>
      </div>

      {/* Notes List */}
      {notes.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            Notes ({notes.length})
          </h3>
          <div className="space-y-2">
            {notes.map((note) => (
              <div
                key={note.id}
                className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600"
              >
                {editingNoteId === note.id ? (
                  <div className="space-y-2">
                    <textarea
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm
                                 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                                 focus:outline-none focus:ring-2 focus:ring-primary-500
                                 resize-none transition-smooth"
                      rows={2}
                    />
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setEditingNoteId(null)}
                        className="p-1.5 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-smooth"
                      >
                        <X size={16} />
                      </button>
                      <button
                        onClick={handleSaveEdit}
                        className="p-1.5 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900 rounded transition-smooth"
                      >
                        <Check size={16} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-sm text-gray-700 dark:text-gray-200 break-words">
                        {note.content}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {formatDate(note.updatedAt)}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() =>
                          handleStartEdit(note.id, note.content)
                        }
                        className="p-1.5 text-gray-500 dark:text-gray-400 hover:bg-blue-100 dark:hover:bg-blue-900 hover:text-blue-600 dark:hover:text-blue-400
                                   rounded transition-smooth"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => onDeleteNote(note.id)}
                        className="p-1.5 text-gray-500 dark:text-gray-400 hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-400
                                   rounded transition-smooth"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {notes.length === 0 && newNoteContent === "" && (
        <div className="text-center py-6">
          <p className="text-sm text-gray-500 dark:text-gray-400">No notes yet</p>
        </div>
      )}
    </div>
  );
}
