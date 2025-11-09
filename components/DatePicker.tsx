"use client";

import { useState, useRef, useEffect } from "react";
import { Calendar, X } from "lucide-react";
import clsx from "clsx";

interface DatePickerProps {
  value?: string | null;
  onChange: (date: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function DatePicker({
  value,
  onChange,
  placeholder = "Select due date",
  disabled = false,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [displayValue, setDisplayValue] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value) {
      const date = new Date(value);
      setDisplayValue(date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } else {
      setDisplayValue("");
    }
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateValue = e.target.value;
    if (dateValue) {
      // Convert to ISO string format for storage
      const date = new Date(dateValue);
      onChange(date.toISOString());
    } else {
      onChange(null);
    }
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
  };

  // Format date for input type="datetime-local"
  const getInputValue = () => {
    if (!value) return "";
    const date = new Date(value);
    // Format: YYYY-MM-DDTHH:mm
    return date.toISOString().slice(0, 16);
  };

  const getDaysUntilDue = () => {
    if (!value) return null;
    const now = new Date();
    const dueDate = new Date(value);
    const diffTime = dueDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getDueStatus = () => {
    const daysUntil = getDaysUntilDue();
    if (daysUntil === null) return null;
    if (daysUntil < 0) return "overdue";
    if (daysUntil === 0) return "today";
    if (daysUntil === 1) return "tomorrow";
    if (daysUntil <= 7) return "upcoming";
    return "future";
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case "overdue":
        return "text-red-600 bg-red-50";
      case "today":
        return "text-orange-600 bg-orange-50";
      case "tomorrow":
        return "text-yellow-600 bg-yellow-50";
      case "upcoming":
        return "text-blue-600 bg-blue-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const status = getDueStatus();

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={clsx(
          "w-full flex items-center gap-2 px-3 py-2 border rounded-lg",
          "bg-white text-sm transition-colors",
          disabled
            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
            : "border-gray-300 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500",
          status && getStatusColor(status)
        )}
      >
        <Calendar size={16} />
        <span className="flex-1 text-left">
          {displayValue || placeholder}
        </span>
        {value && (
          <X
            size={16}
            onClick={handleClear}
            className="hover:text-red-600"
          />
        )}
      </button>

      {isOpen && !disabled && (
        <div className="absolute top-full left-0 mt-2 z-50 bg-white border border-gray-300 rounded-lg shadow-lg p-4">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Date & Time
              </label>
              <input
                type="datetime-local"
                value={getInputValue()}
                onChange={handleDateChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {status && getDaysUntilDue() !== null && (
              <div
                className={clsx(
                  "text-sm font-medium px-3 py-2 rounded",
                  getStatusColor(status)
                )}
              >
                {status === "overdue" &&
                  `${Math.abs(getDaysUntilDue()!)} days overdue`}
                {status === "today" && "Due today"}
                {status === "tomorrow" && "Due tomorrow"}
                {status === "upcoming" &&
                  `Due in ${getDaysUntilDue()} days`}
                {status === "future" &&
                  `Due in ${getDaysUntilDue()} days`}
              </div>
            )}

            <button
              onClick={() => setIsOpen(false)}
              className="w-full px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
