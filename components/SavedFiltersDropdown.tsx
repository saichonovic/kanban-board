'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Star, Trash2 } from 'lucide-react';
import { SavedFilter } from '@/lib/types';

interface SavedFiltersDropdownProps {
  filters: SavedFilter[];
  onSelectFilter: (filterId: string) => void;
  onDeleteFilter: (filterId: string) => void;
  currentFilterId?: string;
}

export default function SavedFiltersDropdown({
  filters,
  onSelectFilter,
  onDeleteFilter,
  currentFilterId,
}: SavedFiltersDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isOpen]);

  if (filters.length === 0) {
    return null;
  }

  const currentFilter = filters.find((f) => f.id === currentFilterId);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-2 px-3 py-2 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-100 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-800 transition-colors text-sm font-medium"
      >
        <Star className="w-4 h-4" />
        {currentFilter ? currentFilter.name : 'Saved Filters'}
        <ChevronDown className="w-4 h-4" />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-40">
          <div className="max-h-96 overflow-y-auto">
            {filters.map((filter) => (
              <div
                key={filter.id}
                className={`flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                  filter.id === currentFilterId
                    ? 'bg-blue-50 dark:bg-blue-900'
                    : ''
                }`}
              >
                <button
                  onClick={() => {
                    onSelectFilter(filter.id);
                    setIsOpen(false);
                  }}
                  className="flex-1 text-left"
                >
                  <div className="font-medium text-gray-900 dark:text-gray-100">
                    {filter.name}
                  </div>
                  {filter.description && (
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {filter.description}
                    </div>
                  )}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteFilter(filter.id);
                  }}
                  className="p-1 hover:bg-red-100 dark:hover:bg-red-900 rounded transition-colors ml-2"
                  aria-label="Delete filter"
                >
                  <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
