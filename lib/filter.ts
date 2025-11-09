import {
  Card,
  FilterCriteria,
  FilterGroup,
  FilterOperator,
  TextSearchFilter,
  PriorityFilter,
  AssigneeFilter,
  DueDateFilter,
  LabelFilter,
  StatusFilter,
  Note,
} from './types';

/**
 * Get date range boundaries for relative date filters
 */
export function getDateRangeBoundaries(
  rangeType: string,
  customStart?: number,
  customEnd?: number
): { startDate: number; endDate: number } {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayTime = today.getTime();

  let startDate = todayTime;
  let endDate = todayTime + 24 * 60 * 60 * 1000 - 1; // End of today

  switch (rangeType) {
    case 'today':
      // Already set above
      break;

    case 'thisWeek': {
      const firstDay = todayTime - now.getDay() * 24 * 60 * 60 * 1000;
      const lastDay = firstDay + 6 * 24 * 60 * 60 * 1000;
      startDate = firstDay;
      endDate = lastDay + 24 * 60 * 60 * 1000 - 1;
      break;
    }

    case 'nextWeek': {
      const nextWeekStart =
        todayTime + (7 - now.getDay()) * 24 * 60 * 60 * 1000;
      const nextWeekEnd = nextWeekStart + 6 * 24 * 60 * 60 * 1000;
      startDate = nextWeekStart;
      endDate = nextWeekEnd + 24 * 60 * 60 * 1000 - 1;
      break;
    }

    case 'thisMonth': {
      const firstDay = new Date(
        now.getFullYear(),
        now.getMonth(),
        1
      ).getTime();
      const lastDay = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0
      ).getTime();
      startDate = firstDay;
      endDate = lastDay + 24 * 60 * 60 * 1000 - 1;
      break;
    }

    case 'nextMonth': {
      const firstDay = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        1
      ).getTime();
      const lastDay = new Date(
        now.getFullYear(),
        now.getMonth() + 2,
        0
      ).getTime();
      startDate = firstDay;
      endDate = lastDay + 24 * 60 * 60 * 1000 - 1;
      break;
    }

    case 'overdue':
      // Past dates, from epoch to now
      startDate = 0;
      endDate = todayTime - 1;
      break;

    case 'custom':
      if (customStart !== undefined) startDate = customStart;
      if (customEnd !== undefined) endDate = customEnd;
      break;
  }

  return { startDate, endDate };
}

/**
 * Check if a card matches a text search filter
 */
export function matchesTextSearchFilter(
  card: Card,
  filter: TextSearchFilter
): boolean {
  const searchTerm = filter.searchTerm.toLowerCase();
  if (!searchTerm) return true;

  for (const field of filter.searchFields) {
    if (field === 'title' && card.title.toLowerCase().includes(searchTerm)) {
      return true;
    }
    if (
      field === 'description' &&
      card.description?.toLowerCase().includes(searchTerm)
    ) {
      return true;
    }
    if (
      field === 'notes' &&
      card.notes.some((note) => note.content.toLowerCase().includes(searchTerm))
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Check if a card matches a priority filter
 */
export function matchesPriorityFilter(
  card: Card,
  filter: PriorityFilter
): boolean {
  return filter.values.includes(card.priority);
}

/**
 * Check if a card matches an assignee filter
 */
export function matchesAssigneeFilter(
  card: Card,
  filter: AssigneeFilter
): boolean {
  if (filter.includeUnassigned && !card.assigneeId) {
    return true;
  }
  if (card.assigneeId && filter.userIds.includes(card.assigneeId)) {
    return true;
  }
  return false;
}

/**
 * Check if a card matches a due date filter
 */
export function matchesDueDateFilter(
  card: Card,
  filter: DueDateFilter
): boolean {
  if (!card.dueDate) return false;

  const { startDate, endDate } = getDateRangeBoundaries(
    filter.rangeType,
    filter.customStartDate,
    filter.customEndDate
  );

  return card.dueDate >= startDate && card.dueDate <= endDate;
}

/**
 * Check if a card matches a label filter
 */
export function matchesLabelFilter(
  card: Card,
  filter: LabelFilter
): boolean {
  if (filter.matchType === 'any') {
    return filter.values.some((label) => card.labels.includes(label));
  } else {
    // 'all' - card must have all specified labels
    return filter.values.every((label) => card.labels.includes(label));
  }
}

/**
 * Check if a card matches a status filter
 */
export function matchesStatusFilter(
  card: Card,
  filter: StatusFilter
): boolean {
  return filter.columnIds.includes(card.columnId);
}

/**
 * Check if a card matches a single filter criterion
 */
export function matchesFilter(card: Card, filter: FilterCriteria): boolean {
  switch (filter.type) {
    case 'text':
      return matchesTextSearchFilter(card, filter);
    case 'priority':
      return matchesPriorityFilter(card, filter);
    case 'assignee':
      return matchesAssigneeFilter(card, filter);
    case 'dueDate':
      return matchesDueDateFilter(card, filter);
    case 'label':
      return matchesLabelFilter(card, filter);
    case 'status':
      return matchesStatusFilter(card, filter);
    default:
      return true;
  }
}

/**
 * Apply a single filter operator to a set of boolean results
 */
function applyOperator(
  results: boolean[],
  operator: FilterOperator
): boolean {
  if (results.length === 0) return true;

  switch (operator) {
    case 'AND':
      return results.every((result) => result);
    case 'OR':
      return results.some((result) => result);
    case 'NOT':
      // NOT applies to the first result only
      return !results[0];
    default:
      return true;
  }
}

/**
 * Recursively apply a filter group to a card
 */
export function matchesFilterGroup(
  card: Card,
  filterGroup: FilterGroup
): boolean {
  // Evaluate all criteria in this group
  const criteriaResults = filterGroup.criteria.map((criteria) =>
    matchesFilter(card, criteria)
  );

  // Evaluate all child groups recursively
  const childResults =
    filterGroup.children?.map((child) => matchesFilterGroup(card, child)) || [];

  // Combine all results
  const allResults = [...criteriaResults, ...childResults];

  // Apply the operator
  return applyOperator(allResults, filterGroup.operator);
}

/**
 * Filter cards based on a filter group
 */
export function filterCards(
  cards: Card[],
  filterGroup: FilterGroup | null
): Card[] {
  if (!filterGroup || filterGroup.criteria.length === 0) {
    return cards;
  }

  return cards.filter((card) => matchesFilterGroup(card, filterGroup));
}

/**
 * Get all unique labels from cards
 */
export function getAvailableLabels(cards: Card[]): string[] {
  const labels = new Set<string>();
  cards.forEach((card) => {
    card.labels.forEach((label) => labels.add(label));
  });
  return Array.from(labels).sort();
}

/**
 * Get all unique assignees from cards
 */
export function getAvailableAssignees(cards: Card[]): string[] {
  const assignees = new Set<string>();
  cards.forEach((card) => {
    if (card.assigneeId) {
      assignees.add(card.assigneeId);
    }
  });
  return Array.from(assignees).sort();
}

/**
 * Build a text representation of a filter group for display
 */
export function filterGroupToString(filterGroup: FilterGroup): string {
  const parts: string[] = [];

  filterGroup.criteria.forEach((criteria) => {
    switch (criteria.type) {
      case 'text':
        parts.push(`Search: "${criteria.searchTerm}"`);
        break;
      case 'priority':
        parts.push(`Priority: ${criteria.values.join(', ')}`);
        break;
      case 'assignee':
        const assigneeLabel = criteria.includeUnassigned
          ? 'Assignee: (Unassigned or assigned)'
          : `Assignee: ${criteria.userIds.join(', ')}`;
        parts.push(assigneeLabel);
        break;
      case 'dueDate':
        parts.push(
          `Due Date: ${criteria.rangeType}${
            criteria.rangeType === 'custom'
              ? ` (${criteria.customStartDate} - ${criteria.customEndDate})`
              : ''
          }`
        );
        break;
      case 'label':
        parts.push(`Labels: ${criteria.values.join(', ')}`);
        break;
      case 'status':
        parts.push(`Status: ${criteria.columnIds.join(', ')}`);
        break;
    }
  });

  if (filterGroup.children && filterGroup.children.length > 0) {
    const childStrings = filterGroup.children.map((child) =>
      filterGroupToString(child)
    );
    parts.push(...childStrings);
  }

  return `(${parts.join(` ${filterGroup.operator} `)})`;
}
