"use client";

import { useState, useRef, useEffect } from "react";
import { Priority } from "@/lib/types";
import { ChevronDown, AlertCircle, AlertCircleIcon } from "lucide-react";

interface PriorityDropdownProps {
  value?: Priority;
  onChange: (priority: Priority) => void;
  disabled?: boolean;
}

const PRIORITY_OPTIONS: { value: Priority; label: string; color: string; icon: React.ReactNode }[] = [
  {
    value: "NONE",
    label: "None",
    color: "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300",
    icon: <div className="w-2 h-2 rounded-full bg-gray-400" />,
  },
  {
    value: "LOW",
    label: "Low",
    color: "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300",
    icon: <div className="w-2 h-2 rounded-full bg-blue-400" />,
  },
  {
    value: "MEDIUM",
    label: "Medium",
    color: "bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300",
    icon: <div className="w-2 h-2 rounded-full bg-yellow-400" />,
  },
  {
    value: "HIGH",
    label: "High",
    color: "bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300",
    icon: <AlertCircle size={14} />,
  },
];

export function PriorityDropdown({ value = "NONE", onChange, disabled = false }: PriorityDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = PRIORITY_OPTIONS.find((opt) => opt.value === value);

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

  const handleSelect = (option: Priority) => {
    onChange(option);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-smooth ${
          selectedOption?.color
        } ${disabled ? "opacity-50 cursor-not-allowed" : "hover:shadow-md cursor-pointer"}`}
      >
        <span className="flex items-center gap-1.5">
          {selectedOption?.icon}
          {selectedOption?.label}
        </span>
        <ChevronDown
          size={14}
          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && !disabled && (
        <div className="absolute top-full mt-2 right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 min-w-max">
          {PRIORITY_OPTIONS.map((option) => (
            <button
              key={option.value}
              onClick={() => handleSelect(option.value)}
              className={`w-full text-left px-4 py-2 text-sm transition-smooth flex items-center gap-2 ${
                value === option.value
                  ? "bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              <span className="flex items-center gap-1.5">
                {option.icon}
                {option.label}
              </span>
              {value === option.value && (
                <span className="ml-auto text-primary-600 dark:text-primary-400">✓</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
