export interface Note {
  id: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

export interface Card {
  id: string;
  title: string;
  description?: string;
  notes: Note[];
  priority: 'low' | 'medium' | 'high';
  dueDate?: number; // Unix timestamp
  labels: string[]; // Array of label names
  assigneeId?: string; // User ID of assignee
  columnId: string;
  createdAt: number;
  updatedAt: number;
}

export interface Column {
  id: string;
  title: string;
  cards: Card[];
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface BoardState {
  columns: Column[];
  lastUpdated: number;
}

// Filter Types
export type FilterOperator = 'AND' | 'OR' | 'NOT';
export type DateRangeType = 'today' | 'thisWeek' | 'nextWeek' | 'thisMonth' | 'nextMonth' | 'overdue' | 'custom';
export type PriorityLevel = 'low' | 'medium' | 'high';

export interface TextSearchFilter {
  type: 'text';
  searchTerm: string;
  searchFields: ('title' | 'description' | 'notes')[];
}

export interface PriorityFilter {
  type: 'priority';
  values: PriorityLevel[];
}

export interface AssigneeFilter {
  type: 'assignee';
  userIds: string[];
  includeUnassigned?: boolean;
}

export interface DueDateFilter {
  type: 'dueDate';
  rangeType: DateRangeType;
  customStartDate?: number; // Unix timestamp
  customEndDate?: number;   // Unix timestamp
}

export interface LabelFilter {
  type: 'label';
  values: string[];
  matchType: 'any' | 'all'; // Match any label or all labels
}

export interface StatusFilter {
  type: 'status';
  columnIds: string[];
}

export type FilterCriteria =
  | TextSearchFilter
  | PriorityFilter
  | AssigneeFilter
  | DueDateFilter
  | LabelFilter
  | StatusFilter;

export interface FilterGroup {
  operator: FilterOperator;
  criteria: FilterCriteria[];
  children?: FilterGroup[];
}

export interface SavedFilter {
  id: string;
  name: string;
  description?: string;
  boardId: string;
  userId: string;
  filterData: FilterGroup;
  isDefault: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface FilterShare {
  id: string;
  filterId: string;
  userId: string; // User the filter is shared with
  createdAt: number;
}

export interface FilterState {
  activeFilters: FilterCriteria[];
  operator: FilterOperator;
  savedFilters: SavedFilter[];
  currentFilterId?: string; // Currently applied filter
  isOpen: boolean;
}
