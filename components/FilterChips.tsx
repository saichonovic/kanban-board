'use client';

import { X } from 'lucide-react';
import { FilterCriteria } from '@/lib/types';

interface FilterChipsProps {
  filters: FilterCriteria[];
  onRemove: (index: number) => void;
}

export default function FilterChips({ filters, onRemove }: FilterChipsProps) {
  const getFilterLabel = (filter: FilterCriteria): string => {
    switch (filter.type) {
      case 'text':
        return `Search: "${filter.searchTerm}"`;
      case 'priority':
        return `Priority: ${filter.values.join(', ')}`;
      case 'assignee':
        return filter.includeUnassigned
          ? 'Unassigned or assigned'
          : `Assigned to: ${filter.userIds.length}`;
      case 'dueDate':
        return `Due: ${filter.rangeType}`;
      case 'label':
        return `Labels: ${filter.values.join(', ')}`;
      case 'status':
        return `Status: ${filter.columnIds.length}`;
      default:
        return 'Unknown filter';
    }
  };

  if (filters.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {filters.map((filter, index) => (
        <div
          key={index}
          className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 text-sm rounded-full"
        >
          <span>{getFilterLabel(filter)}</span>
          <button
            onClick={() => onRemove(index)}
            className="p-0.5 hover:bg-blue-200 dark:hover:bg-blue-800 rounded-full transition-colors"
            aria-label={`Remove ${getFilterLabel(filter)} filter`}
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}
    </div>
  );
}
