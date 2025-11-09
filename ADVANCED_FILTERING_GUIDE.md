# Advanced Filtering & Search Feature Guide

## Overview

The Advanced Filtering & Search functionality transforms your Kanban board into a powerful task management tool by enabling users to quickly find and focus on relevant cards. This comprehensive guide explains how to use, implement, and extend the filtering system.

## Features

### 1. **Text Search**
Search cards by keywords in:
- Card title
- Card description
- Notes/comments

**Example:** Search "bug" to find all cards with "bug" in their title, description, or notes.

### 2. **Multi-Criteria Filtering**

#### Priority Filter
Filter cards by priority levels: **Low**, **Medium**, **High**
- Combine multiple priorities with AND/OR operators
- Example: Show all "High" AND "Medium" priority cards

#### Assignee Filter
- Filter by specific team members
- Include/exclude unassigned cards
- Example: Show all cards assigned to "John Doe"

#### Due Date Filter
Predefined ranges:
- Today
- This Week
- Next Week
- This Month
- Next Month
- Overdue
- Custom date range

Example: Show all overdue tasks to prioritize urgent work

#### Labels/Tags Filter
- Filter by one or more labels
- Match any label (OR) or all labels (AND)
- Example: Show cards with both "Bug" AND "Urgent" labels

#### Status/Column Filter
- Filter to show cards only in specific columns
- Example: Show cards in "In Progress" and "Review" columns only

### 3. **Logical Operators**

Combine multiple filter criteria using:
- **AND**: Show cards matching ALL criteria (most restrictive)
- **OR**: Show cards matching ANY criteria (least restrictive)
- **NOT**: Exclude cards matching criteria

**Example combinations:**
- Priority = High AND Status = In Progress
- Label = Bug OR Label = Enhancement
- NOT Assignee = Unassigned

### 4. **Saved Filters**

#### Create Saved Filters
Save frequently used filter combinations for quick access:
- Give filters meaningful names
- Add descriptions for team reference
- Set as default view for a board

#### Share Filters
- Share saved filters with team members
- Everyone sees the same filter criteria
- Ensures consistent reporting and visibility

#### Default Filters
- Set a saved filter as the board's default view
- Board loads with the default filter applied
- Helps teams focus on important tasks

## User Interface

### Main Filter Bar (Board Header)

```
[Search box] [Advanced Filters] [Clear All]
```

- **Search Box**: Quick text search
- **Advanced Filters**: Opens filter panel for complex queries
- **Clear All**: Remove all active filters (when filters are active)

### Filter Chips

When filters are active, they appear as removable chips:
```
[Search: "bug"] [Priority: high] [Due: today] [×]
```

Click the × to remove individual filters.

### Operator Selector

When multiple filters are active:
```
Combining with: [AND] [OR] [NOT]
```

Switch between operators to change how filters combine.

### Filter Panel

Opens with "Advanced Filters" button. Contains tabs for:
- **Text Search**: Keyword search
- **Priority**: Multi-select priorities
- **Assignee**: Multi-select team members
- **Due Date**: Predefined or custom ranges
- **Label**: Multi-select labels with match type
- **Status**: Multi-select columns

## API Endpoints

### Search Endpoint
```
GET /api/cards/search?boardId=board_123&q=bug&priority=high&assigneeId=user_456
```

**Parameters:**
- `boardId` (required): Board ID to search in
- `q`: Search query for text search
- `priority`: Comma-separated (low,medium,high)
- `assigneeId`: Single assignee user ID
- `labels`: Comma-separated label names
- `columnIds`: Comma-separated column IDs
- `dueDateRange`: Date range type

**Response:**
```json
{
  "cards": [
    {
      "id": "card_123",
      "title": "Fix critical bug",
      "priority": "high",
      "dueDate": 1699507200000,
      "labels": ["bug", "urgent"],
      "assigneeId": "user_456",
      ...
    }
  ],
  "count": 1
}
```

### Saved Filters Endpoints

**List Filters:**
```
GET /api/filters?boardId=board_123
```

**Create Filter:**
```
POST /api/filters
{
  "name": "My High Priority Tasks",
  "description": "High priority cards assigned to me",
  "boardId": "board_123",
  "filterData": {
    "operator": "AND",
    "criteria": [
      {
        "type": "priority",
        "values": ["high"]
      },
      {
        "type": "assignee",
        "userIds": ["user_456"]
      }
    ]
  }
}
```

**Update Filter:**
```
PATCH /api/filters/filter_123
{
  "name": "Updated name",
  "filterData": {...}
}
```

**Delete Filter:**
```
DELETE /api/filters/filter_123
```

**Share Filter:**
```
POST /api/filters/filter_123/share
{
  "userIds": ["user_456", "user_789"]
}
```

## Type Definitions

### FilterCriteria Types

```typescript
// Text search
{
  type: 'text';
  searchTerm: string;
  searchFields: ('title' | 'description' | 'notes')[];
}

// Priority
{
  type: 'priority';
  values: ('low' | 'medium' | 'high')[];
}

// Assignee
{
  type: 'assignee';
  userIds: string[];
  includeUnassigned?: boolean;
}

// Due Date
{
  type: 'dueDate';
  rangeType: 'today' | 'thisWeek' | 'nextWeek' | 'thisMonth' | 'nextMonth' | 'overdue' | 'custom';
  customStartDate?: number;
  customEndDate?: number;
}

// Labels
{
  type: 'label';
  values: string[];
  matchType: 'any' | 'all';
}

// Status
{
  type: 'status';
  columnIds: string[];
}
```

## Implementation Details

### Client-Side Architecture

**Files:**
- `lib/types.ts` - Type definitions
- `lib/filter.ts` - Core filtering logic
- `hooks/useFilterContext.ts` - Filter state management
- `components/FilterSearchBar.tsx` - Search input
- `components/FilterPanel.tsx` - Filter builder UI
- `components/FilterChips.tsx` - Active filters display
- `components/SavedFiltersDropdown.tsx` - Saved filters list
- `components/Board.tsx` - Main board with integrated filtering

**Filter Execution Flow:**
1. User interacts with filter UI
2. `useFilterContext` hook updates filter state
3. Filter state is persisted to localStorage
4. Board component calls `filterCards()` with filter group
5. `filterCards()` applies each filter criterion sequentially
6. Filtered results are displayed in columns

### Server-Side Architecture

**Files:**
- `app/api/cards/search/route.ts` - Search with filters
- `app/api/filters/route.ts` - CRUD for saved filters
- `app/api/filters/[id]/route.ts` - Update/delete individual filters
- `app/api/filters/[id]/share/route.ts` - Share filters

**Database:**
- Extended Card model with: `priority`, `dueDate`, `labels`, `assigneeId`
- New SavedFilter model for persisting filter combinations
- New FilterShare model for sharing filters with team members

## Core Functions

### `filterCards(cards: Card[], filterGroup: FilterGroup): Card[]`
Main function to apply filters to a card array.

```typescript
import { filterCards } from '@/lib/filter';

const filteredCards = filterCards(cards, filterGroup);
```

### `matchesFilterGroup(card: Card, filterGroup: FilterGroup): boolean`
Check if a single card matches a filter group.

### `getDateRangeBoundaries(rangeType: string): { startDate, endDate }`
Convert relative date ranges to millisecond timestamps.

### `getAvailableLabels(cards: Card[]): string[]`
Extract all unique labels from cards.

### `getAvailableAssignees(cards: Card[]): string[]`
Extract all unique assignees from cards.

## Hooks

### `useFilterContext()`

Manages filter state and operations:

```typescript
const {
  filterState,          // Current filter state
  isLoading,           // Loading state
  addFilter,           // Add a filter criterion
  removeFilter,        // Remove filter by index
  clearFilters,        // Clear all filters
  setOperator,         // Set AND/OR/NOT operator
  toggleFilterPanel,   // Show/hide filter panel
  closeFilterPanel,    // Close filter panel
  addSavedFilter,      // Add to saved filters list
  removeSavedFilter,   // Remove from saved filters
  setSavedFilters,     // Replace all saved filters
  applySavedFilter,    // Apply a saved filter
  getFilterGroup,      // Get current filter group
} = useFilterContext();
```

## Usage Examples

### Basic Text Search
```typescript
<FilterSearchBar
  onSearch={(term) => {
    addFilter({
      type: 'text',
      searchTerm: term,
      searchFields: ['title', 'description'],
    });
  }}
/>
```

### Filter by Multiple Priorities
```typescript
addFilter({
  type: 'priority',
  values: ['high', 'medium'],
});
```

### Filter Overdue Tasks Assigned to Specific User
```typescript
// Operator: AND
addFilter({
  type: 'dueDate',
  rangeType: 'overdue',
});

addFilter({
  type: 'assignee',
  userIds: ['user_456'],
});
```

### Save a Filter
```typescript
const filterGroup = getFilterGroup();

await fetch('/api/filters', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'My Urgent Tasks',
    description: 'High priority tasks due this week',
    boardId: 'board_123',
    filterData: filterGroup,
  }),
});
```

## Database Schema

### Card Model Extensions
```sql
ALTER TABLE cards ADD COLUMN priority VARCHAR(50) DEFAULT 'medium';
ALTER TABLE cards ADD COLUMN "dueDate" TIMESTAMP;
ALTER TABLE cards ADD COLUMN labels TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE cards ADD COLUMN "assigneeId" VARCHAR(255);
ALTER TABLE cards ADD CONSTRAINT fk_assignee
  FOREIGN KEY ("assigneeId") REFERENCES users(id) ON DELETE SET NULL;

CREATE INDEX idx_cards_priority ON cards(priority);
CREATE INDEX idx_cards_dueDate ON cards("dueDate");
CREATE INDEX idx_cards_assigneeId ON cards("assigneeId");
```

### SavedFilter Model
```sql
CREATE TABLE saved_filters (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  "boardId" VARCHAR(255) NOT NULL,
  "userId" VARCHAR(255) NOT NULL,
  "filterData" TEXT NOT NULL,
  "isDefault" BOOLEAN DEFAULT FALSE,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("boardId") REFERENCES boards(id) ON DELETE CASCADE,
  FOREIGN KEY ("userId") REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_saved_filters_boardId ON saved_filters("boardId");
CREATE INDEX idx_saved_filters_userId ON saved_filters("userId");
CREATE INDEX idx_saved_filters_isDefault ON saved_filters("isDefault");
```

### FilterShare Model
```sql
CREATE TABLE filter_shares (
  id VARCHAR(255) PRIMARY KEY,
  "filterId" VARCHAR(255) NOT NULL,
  "userId" VARCHAR(255) NOT NULL,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("filterId", "userId"),
  FOREIGN KEY ("filterId") REFERENCES saved_filters(id) ON DELETE CASCADE,
  FOREIGN KEY ("userId") REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_filter_shares_filterId ON filter_shares("filterId");
CREATE INDEX idx_filter_shares_userId ON filter_shares("userId");
```

## Performance Considerations

### Optimization Techniques

1. **Memoization**: `useMemo` hooks in Board component prevent unnecessary filtering
2. **Lazy Filtering**: Filters applied only when filter state changes
3. **Database Indexes**: Indexes on priority, dueDate, assigneeId speed up searches
4. **Cached Filter State**: localStorage reduces round-trips to server

### Large Dataset Handling

For boards with 1000+ cards:
1. Implement server-side pagination in `/api/cards/search`
2. Use database-level filtering for initial results
3. Apply client-side filters to final results
4. Consider infinite scroll for performance

## Extending the Feature

### Adding a Custom Filter Type

1. **Add Type Definition** (lib/types.ts):
```typescript
interface CustomFilter {
  type: 'custom';
  customField: string;
}
```

2. **Add Matching Function** (lib/filter.ts):
```typescript
function matchesCustomFilter(card: Card, filter: CustomFilter): boolean {
  // Your logic here
  return true;
}
```

3. **Update Filter Matching** (lib/filter.ts):
```typescript
export function matchesFilter(card: Card, filter: FilterCriteria): boolean {
  switch (filter.type) {
    // ...existing cases...
    case 'custom':
      return matchesCustomFilter(card, filter);
  }
}
```

4. **Add UI Component** (components/FilterPanel.tsx):
Add new tab and form fields for your custom filter.

## Troubleshooting

### Filters Not Applying
- Check browser console for errors
- Verify filter state is being updated with `useFilterContext()`
- Ensure card data includes required fields (priority, dueDate, labels, etc.)

### Performance Issues
- Check number of cards being filtered
- Verify indexes exist on filtered database columns
- Consider implementing server-side filtering for large datasets

### Saved Filters Not Persisting
- Check browser localStorage is enabled
- Verify API endpoints are responding correctly
- Check database migrations have been applied

## Future Enhancements

1. **Advanced Query Syntax**: Support URL-based filter queries
2. **Filter Suggestions**: AI-powered filter recommendations
3. **Quick Filters**: One-click filters for common queries
4. **Filter Analytics**: Show insights on most-used filters
5. **Collaborative Filtering**: Real-time filter sharing and updates
6. **Mobile Optimization**: Responsive filter panel for mobile devices
7. **Filter Templates**: Pre-built filter sets for common use cases
8. **Time-based Automation**: Auto-apply filters based on time/schedule

## Support

For issues, feature requests, or contributions, please refer to the main project documentation and GitHub repository.

---

**Version:** 1.0
**Last Updated:** November 2024
**Status:** Production Ready
