"use client";

import { useState, useRef, useEffect } from "react";
import { X, ChevronDown } from "lucide-react";

interface LabelsMultiSelectProps {
  value: string[];
  onChange: (labels: string[]) => void;
  disabled?: boolean;
  availableLabels?: string[];
}

const DEFAULT_LABELS = ["Bug", "Feature", "Design", "Documentation", "Performance", "Security"];

const LABEL_COLORS: { [key: string]: string } = {
  "Bug": "bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 border-red-300 dark:border-red-700",
  "Feature": "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 border-green-300 dark:border-green-700",
  "Design": "bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-700",
  "Documentation": "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700",
  "Performance": "bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-700",
  "Security": "bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700",
};

export function LabelsMultiSelect({
  value = [],
  onChange,
  disabled = false,
  availableLabels = DEFAULT_LABELS,
}: LabelsMultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus input when dropdown opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleAddLabel = (label: string) => {
    if (!value.includes(label)) {
      onChange([...value, label]);
    }
    setInputValue("");
  };

  const handleRemoveLabel = (label: string) => {
    onChange(value.filter((l) => l !== label));
  };

  const handleCreateLabel = (label: string) => {
    if (label.trim() && !value.includes(label.trim())) {
      handleAddLabel(label.trim());
    }
  };

  // Filter available labels based on input and remove already selected
  const filteredLabels = availableLabels.filter(
    (label) =>
      label.toLowerCase().includes(inputValue.toLowerCase()) &&
      !value.includes(label)
  );

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`flex items-center gap-2 flex-wrap px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600
                       bg-white dark:bg-gray-800 min-h-[42px] transition-smooth ${
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-gray-400 dark:hover:border-gray-500"
        }`}
      >
        {value.length > 0 ? (
          value.map((label) => (
            <span
              key={label}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                LABEL_COLORS[label] || "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600"
              }`}
            >
              {label}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveLabel(label);
                }}
                disabled={disabled}
                className="hover:opacity-70 transition-opacity"
              >
                <X size={12} />
              </button>
            </span>
          ))
        ) : (
          <span className="text-gray-400 dark:text-gray-500 text-sm">Select labels...</span>
        )}
        <ChevronDown
          size={16}
          className={`ml-auto text-gray-400 transition-transform flex-shrink-0 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </div>

      {isOpen && !disabled && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
          <div className="p-2 border-b border-gray-200 dark:border-gray-700">
            <input
              ref={inputRef}
              type="text"
              placeholder="Search or create label..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && inputValue.trim()) {
                  e.preventDefault();
                  handleCreateLabel(inputValue);
                }
              }}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm
                         bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100
                         focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="max-h-48 overflow-y-auto">
            {filteredLabels.length > 0 ? (
              <>
                {filteredLabels.map((label) => (
                  <button
                    key={label}
                    onClick={() => handleAddLabel(label)}
                    className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-smooth flex items-center gap-2 border-l-4 ${
                      LABEL_COLORS[label] || "bg-gray-50 dark:bg-gray-800 border-gray-300"
                    }`}
                  >
                    <div className="w-2 h-2 rounded-full bg-current" />
                    {label}
                  </button>
                ))}
                {inputValue.trim() && !DEFAULT_LABELS.includes(inputValue.trim()) && (
                  <button
                    onClick={() => handleCreateLabel(inputValue)}
                    className="w-full text-left px-4 py-2.5 text-sm text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900 transition-smooth font-medium border-l-4 border-primary-500"
                  >
                    + Create "{inputValue.trim()}"
                  </button>
                )}
              </>
            ) : inputValue.trim() ? (
              <button
                onClick={() => handleCreateLabel(inputValue)}
                className="w-full text-left px-4 py-2.5 text-sm text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900 transition-smooth font-medium border-l-4 border-primary-500"
              >
                + Create "{inputValue.trim()}"
              </button>
            ) : (
              <div className="px-4 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                All labels selected
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
