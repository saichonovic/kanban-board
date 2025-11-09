'use client';

import { useState, useCallback } from 'react';
import { ChevronDown, Plus, X } from 'lucide-react';
import {
  FilterCriteria,
  TextSearchFilter,
  PriorityFilter,
  AssigneeFilter,
  DueDateFilter,
  LabelFilter,
  StatusFilter,
  Column,
  Card,
} from '@/lib/types';
import { getAvailableLabels, getAvailableAssignees } from '@/lib/filter';

interface FilterPanelProps {
  columns: Column[];
  cards: Card[];
  onAddFilter: (filter: FilterCriteria) => void;
  onClose: () => void;
}

type FilterType = 'text' | 'priority' | 'assignee' | 'dueDate' | 'label' | 'status';

export default function FilterPanel({
  columns,
  cards,
  onAddFilter,
  onClose,
}: FilterPanelProps) {
  const [activeTab, setActiveTab] = useState<FilterType>('text');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>([]);
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);
  const [includeUnassigned, setIncludeUnassigned] = useState(false);
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [labelMatchType, setLabelMatchType] = useState<'any' | 'all'>('any');
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<string>('today');
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');

  const availableLabels = getAvailableLabels(cards);
  const availableAssignees = getAvailableAssignees(cards);

  const handleAddTextFilter = useCallback(() => {
    if (searchTerm.trim()) {
      const filter: TextSearchFilter = {
        type: 'text',
        searchTerm,
        searchFields: ['title', 'description', 'notes'],
      };
      onAddFilter(filter);
      setSearchTerm('');
    }
  }, [searchTerm, onAddFilter]);

  const handleAddPriorityFilter = useCallback(() => {
    if (selectedPriorities.length > 0) {
      const filter: PriorityFilter = {
        type: 'priority',
        values: selectedPriorities as any,
      };
      onAddFilter(filter);
      setSelectedPriorities([]);
    }
  }, [selectedPriorities, onAddFilter]);

  const handleAddAssigneeFilter = useCallback(() => {
    if (selectedAssignees.length > 0 || includeUnassigned) {
      const filter: AssigneeFilter = {
        type: 'assignee',
        userIds: selectedAssignees,
        includeUnassigned,
      };
      onAddFilter(filter);
      setSelectedAssignees([]);
      setIncludeUnassigned(false);
    }
  }, [selectedAssignees, includeUnassigned, onAddFilter]);

  const handleAddDueDateFilter = useCallback(() => {
    const filter: DueDateFilter = {
      type: 'dueDate',
      rangeType: dateRange as any,
      customStartDate:
        dateRange === 'custom' && customStartDate
          ? new Date(customStartDate).getTime()
          : undefined,
      customEndDate:
        dateRange === 'custom' && customEndDate
          ? new Date(customEndDate).getTime()
          : undefined,
    };
    onAddFilter(filter);
    setDateRange('today');
    setCustomStartDate('');
    setCustomEndDate('');
  }, [dateRange, customStartDate, customEndDate, onAddFilter]);

  const handleAddLabelFilter = useCallback(() => {
    if (selectedLabels.length > 0) {
      const filter: LabelFilter = {
        type: 'label',
        values: selectedLabels,
        matchType: labelMatchType,
      };
      onAddFilter(filter);
      setSelectedLabels([]);
      setLabelMatchType('any');
    }
  }, [selectedLabels, labelMatchType, onAddFilter]);

  const handleAddStatusFilter = useCallback(() => {
    if (selectedStatuses.length > 0) {
      const filter: StatusFilter = {
        type: 'status',
        columnIds: selectedStatuses,
      };
      onAddFilter(filter);
      setSelectedStatuses([]);
    }
  }, [selectedStatuses, onAddFilter]);

  const togglePriority = (priority: string) => {
    setSelectedPriorities((prev) =>
      prev.includes(priority)
        ? prev.filter((p) => p !== priority)
        : [...prev, priority]
    );
  };

  const toggleAssignee = (assigneeId: string) => {
    setSelectedAssignees((prev) =>
      prev.includes(assigneeId)
        ? prev.filter((a) => a !== assigneeId)
        : [...prev, assigneeId]
    );
  };

  const toggleLabel = (label: string) => {
    setSelectedLabels((prev) =>
      prev.includes(label)
        ? prev.filter((l) => l !== label)
        : [...prev, label]
    );
  };

  const toggleStatus = (columnId: string) => {
    setSelectedStatuses((prev) =>
      prev.includes(columnId)
        ? prev.filter((s) => s !== columnId)
        : [...prev, columnId]
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Add Filter
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-gray-200 dark:border-gray-700">
          {(
            ['text', 'priority', 'assignee', 'dueDate', 'label', 'status'] as FilterType[]
          ).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'text' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Search keyword
                </label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTextFilter()}
                  placeholder="Enter search term..."
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
              <button
                onClick={handleAddTextFilter}
                disabled={!searchTerm.trim()}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Search Filter
              </button>
            </div>
          )}

          {activeTab === 'priority' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Select priorities
                </label>
                <div className="space-y-2">
                  {['low', 'medium', 'high'].map((priority) => (
                    <label
                      key={priority}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPriorities.includes(priority)}
                        onChange={() => togglePriority(priority)}
                        className="w-4 h-4 rounded"
                      />
                      <span className="text-gray-700 dark:text-gray-300 capitalize">
                        {priority}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <button
                onClick={handleAddPriorityFilter}
                disabled={selectedPriorities.length === 0}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Priority Filter
              </button>
            </div>
          )}

          {activeTab === 'assignee' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Select assignees
                </label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeUnassigned}
                      onChange={(e) => setIncludeUnassigned(e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-gray-700 dark:text-gray-300">
                      Unassigned cards
                    </span>
                  </label>
                  {availableAssignees.map((assigneeId) => (
                    <label
                      key={assigneeId}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedAssignees.includes(assigneeId)}
                        onChange={() => toggleAssignee(assigneeId)}
                        className="w-4 h-4 rounded"
                      />
                      <span className="text-gray-700 dark:text-gray-300">
                        {assigneeId}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <button
                onClick={handleAddAssigneeFilter}
                disabled={selectedAssignees.length === 0 && !includeUnassigned}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Assignee Filter
              </button>
            </div>
          )}

          {activeTab === 'dueDate' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Date range
                </label>
                <div className="space-y-2">
                  {[
                    { value: 'today', label: 'Today' },
                    { value: 'thisWeek', label: 'This Week' },
                    { value: 'nextWeek', label: 'Next Week' },
                    { value: 'thisMonth', label: 'This Month' },
                    { value: 'nextMonth', label: 'Next Month' },
                    { value: 'overdue', label: 'Overdue' },
                    { value: 'custom', label: 'Custom Range' },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="dateRange"
                        value={option.value}
                        checked={dateRange === option.value}
                        onChange={(e) => setDateRange(e.target.value)}
                        className="w-4 h-4"
                      />
                      <span className="text-gray-700 dark:text-gray-300">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {dateRange === 'custom' && (
                <div className="space-y-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Start date
                    </label>
                    <input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      End date
                    </label>
                    <input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                </div>
              )}

              <button
                onClick={handleAddDueDateFilter}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Due Date Filter
              </button>
            </div>
          )}

          {activeTab === 'label' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Select labels
                </label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {availableLabels.map((label) => (
                    <label
                      key={label}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedLabels.includes(label)}
                        onChange={() => toggleLabel(label)}
                        className="w-4 h-4 rounded"
                      />
                      <span className="text-gray-700 dark:text-gray-300">
                        {label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {selectedLabels.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Match type
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="matchType"
                        value="any"
                        checked={labelMatchType === 'any'}
                        onChange={() => setLabelMatchType('any')}
                        className="w-4 h-4"
                      />
                      <span className="text-gray-700 dark:text-gray-300">
                        Match any label
                      </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="matchType"
                        value="all"
                        checked={labelMatchType === 'all'}
                        onChange={() => setLabelMatchType('all')}
                        className="w-4 h-4"
                      />
                      <span className="text-gray-700 dark:text-gray-300">
                        Match all labels
                      </span>
                    </label>
                  </div>
                </div>
              )}

              <button
                onClick={handleAddLabelFilter}
                disabled={selectedLabels.length === 0}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Label Filter
              </button>
            </div>
          )}

          {activeTab === 'status' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Select columns
                </label>
                <div className="space-y-2">
                  {columns.map((column) => (
                    <label
                      key={column.id}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedStatuses.includes(column.id)}
                        onChange={() => toggleStatus(column.id)}
                        className="w-4 h-4 rounded"
                      />
                      <span className="text-gray-700 dark:text-gray-300">
                        {column.title}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <button
                onClick={handleAddStatusFilter}
                disabled={selectedStatuses.length === 0}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Status Filter
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
