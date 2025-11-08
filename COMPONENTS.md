# Component Documentation

## Component Hierarchy

```
Board (Main Component)
├── Column (Multiple)
│   ├── Card (Multiple)
│   │   └── onClick -> CardModal
│   └── Add Card Form
├── CardModal
│   └── NotesList
│       ├── Add Note Form
│       └── Note Items
└── Add Column Form
```

## Component Reference

### Board

**Location**: [components/Board.tsx](components/Board.tsx)

Main kanban board container. Manages drag-and-drop, column display, and card modal.

#### Props

```typescript
interface BoardProps {
  columns: ColumnType[];
  onAddColumn: (title: string) => void;
  onUpdateColumn: (columnId: string, updates: Partial<ColumnType>) => void;
  onDeleteColumn: (columnId: string) => void;
  onAddCard: (columnId: string, title: string, description?: string) => void;
  onUpdateCard: (columnId: string, cardId: string, updates: Partial<CardType>) => void;
  onDeleteCard: (columnId: string, cardId: string) => void;
  onMoveCard: (cardId: string, fromColumnId: string, toColumnId: string, toIndex: number) => void;
  onAddNote: (columnId: string, cardId: string, content: string) => void;
  onUpdateNote: (columnId: string, cardId: string, noteId: string, content: string) => void;
  onDeleteNote: (columnId: string, cardId: string, noteId: string) => void;
}
```

#### Features

- Renders columns in a horizontal scrollable layout
- Handles drag-and-drop card movement
- Manages card modal state
- Responsive design for mobile/tablet

#### Key Methods

```typescript
// Handle card drag start
handleCardDragStart(e, cardId, columnId)

// Handle card drop onto column
handleCardDrop(e, toColumnId)

// Update card through modal
handleUpdateCard(updates)

// Add/update/delete notes on cards
handleAddNote(content)
handleUpdateNote(noteId, content)
handleDeleteNote(noteId)
```

#### Usage

```typescript
<Board
  columns={state.columns}
  onAddColumn={addColumn}
  onUpdateColumn={updateColumn}
  onDeleteColumn={deleteColumn}
  onAddCard={addCard}
  onUpdateCard={updateCard}
  onDeleteCard={deleteCard}
  onMoveCard={moveCard}
  onAddNote={addNote}
  onUpdateNote={updateNote}
  onDeleteNote={deleteNote}
/>
```

---

### Column

**Location**: [components/Column.tsx](components/Column.tsx)

Individual column container with header, card list, and add card form.

#### Props

```typescript
interface ColumnProps {
  column: ColumnType;
  onAddCard: (title: string, description?: string) => void;
  onDeleteCard: (cardId: string) => void;
  onUpdateColumn: (updates: Partial<ColumnType>) => void;
  onDeleteColumn: () => void;
  onCardClick: (card: CardType) => void;
  isDraggingOver?: boolean;
  draggedCardId?: string;
}
```

#### Features

- Edit column title
- Delete column (with all its cards)
- Add new cards with title and description
- Display card count
- Show drag-over highlight
- Visual feedback for dragged cards

#### States

```typescript
// Add card form is open
isAddingCard: boolean
newCardTitle: string
newCardDescription: string

// Edit column title
isEditingTitle: boolean
editedTitle: string
```

#### Usage

```typescript
<Column
  column={column}
  onAddCard={(title, desc) => onAddCard(column.id, title, desc)}
  onDeleteCard={(cardId) => onDeleteCard(column.id, cardId)}
  onUpdateColumn={(updates) => onUpdateColumn(column.id, updates)}
  onDeleteColumn={() => onDeleteColumn(column.id)}
  onCardClick={setSelectedCard}
  isDraggingOver={dragOverColumnId === column.id}
  draggedCardId={draggedCardId}
/>
```

---

### Card

**Location**: [components/Card.tsx](components/Card.tsx)

Individual task card. Displays title, description, and note count.

#### Props

```typescript
interface CardProps {
  card: CardType;
  onDelete: () => void;
  onClick: () => void;
  isDragging?: boolean;
}
```

#### Features

- Display card title and description
- Show note count badge
- Delete button
- Click to open details
- Drag indicator
- Hover effects

#### CSS Classes

- `isDragging` - Reduces opacity during drag
- `hover:shadow-md` - Shadow on hover
- `hover:border-primary-300` - Border color on hover

#### Usage

```typescript
<Card
  card={card}
  onDelete={() => onDeleteCard(column.id, card.id)}
  onClick={() => onCardClick(card)}
  isDragging={draggedCardId === card.id}
/>
```

---

### CardModal

**Location**: [components/CardModal.tsx](components/CardModal.tsx)

Modal dialog for viewing and editing card details, including title, description, and notes.

#### Props

```typescript
interface CardModalProps {
  isOpen: boolean;
  card: CardType | null;
  onClose: () => void;
  onUpdateCard: (updates: Partial<CardType>) => void;
  onAddNote: (content: string) => void;
  onUpdateNote: (noteId: string, content: string) => void;
  onDeleteNote: (noteId: string) => void;
}
```

#### Features

- Edit card title (inline edit)
- Edit card description
- Display creation and update timestamps
- Manage notes through NotesList component
- Save changes automatically

#### States

```typescript
// Title editing
isEditingTitle: boolean
editedTitle: string

// Description editing (auto-save on blur)
editedDescription: string
```

#### Usage

```typescript
<CardModal
  isOpen={!!selectedCard}
  card={selectedCard}
  onClose={() => setSelectedCard(null)}
  onUpdateCard={handleUpdateCard}
  onAddNote={handleAddNote}
  onUpdateNote={handleUpdateNote}
  onDeleteNote={handleDeleteNote}
/>
```

---

### NotesList

**Location**: [components/NotesList.tsx](components/NotesList.tsx)

Component for adding, editing, and deleting notes on a card.

#### Props

```typescript
interface NotesListProps {
  notes: Note[];
  onAddNote: (content: string) => void;
  onUpdateNote: (noteId: string, content: string) => void;
  onDeleteNote: (noteId: string) => void;
}
```

#### Features

- Add new notes with textarea
- Edit existing notes (inline edit)
- Delete notes with confirmation button
- Display note count
- Show formatted timestamps
- Empty state message

#### States

```typescript
// Add new note
newNoteContent: string

// Edit mode
editingNoteId: string | null
editingContent: string
```

#### Usage

```typescript
<NotesList
  notes={card.notes}
  onAddNote={(content) => onAddNote(columnId, cardId, content)}
  onUpdateNote={(noteId, content) => onUpdateNote(columnId, cardId, noteId, content)}
  onDeleteNote={(noteId) => onDeleteNote(columnId, cardId, noteId)}
/>
```

---

### Modal

**Location**: [components/Modal.tsx](components/Modal.tsx)

Reusable modal dialog component used by CardModal.

#### Props

```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg";
}
```

#### Features

- Animated backdrop
- Customizable size
- Close button
- Click outside to close
- Smooth entrance animation

#### Size Variants

- `sm` - max-w-sm (24rem)
- `md` - max-w-md (28rem)
- `lg` - max-w-lg (32rem)

#### Usage

```typescript
<Modal
  isOpen={isOpen}
  onClose={onClose}
  title="Card Details"
  size="lg"
>
  {/* Content */}
</Modal>
```

---

## Hooks Reference

### useLocalStorage

**Location**: [hooks/useLocalStorage.ts](hooks/useLocalStorage.ts)

React hook for managing state with localStorage synchronization.

#### Usage

```typescript
const [value, setValue, isLoaded] = useLocalStorage(key, initialValue);

// Read
console.log(value);

// Write
setValue(newValue);
setValue(prev => ({ ...prev, field: 'new' }));

// Check if loaded
if (isLoaded) {
  // Safe to render
}
```

#### Returns

- `value: T` - Current state value
- `setValue: (value: T | (prev: T) => T) => void` - Update function
- `isLoaded: boolean` - Whether initial value was loaded

#### Features

- Automatic localStorage sync
- Handles hydration correctly
- Supports functional updates
- Error handling and logging

---

### useBoardState

**Location**: [hooks/useBoardState.ts](hooks/useBoardState.ts)

Custom hook for managing kanban board state and operations.

#### Usage

```typescript
const {
  state,
  addColumn,
  updateColumn,
  deleteColumn,
  addCard,
  updateCard,
  deleteCard,
  moveCard,
  addNote,
  updateNote,
  deleteNote
} = useBoardState(initialState);
```

#### State Structure

```typescript
interface BoardState {
  columns: Column[];
  lastUpdated: number;
}
```

#### Operations

All operations return new state (immutable):

**Columns**
- `addColumn(title: string)`
- `updateColumn(columnId: string, updates: Partial<Column>)`
- `deleteColumn(columnId: string)`

**Cards**
- `addCard(columnId: string, title: string, description?: string)`
- `updateCard(columnId: string, cardId: string, updates: Partial<Card>)`
- `deleteCard(columnId: string, cardId: string)`
- `moveCard(cardId: string, fromColumnId: string, toColumnId: string, toIndex: number)`

**Notes**
- `addNote(columnId: string, cardId: string, content: string)`
- `updateNote(columnId: string, cardId: string, noteId: string, content: string)`
- `deleteNote(columnId: string, cardId: string, noteId: string)`

#### Features

- Immutable state updates
- Auto timestamps on changes
- Proper nesting/hierarchy
- Type-safe with TypeScript

---

## Styling Classes

### Custom Tailwind Components

**Buttons**
```css
.btn-primary    /* Primary action button */
.btn-secondary  /* Secondary action button */
.btn-ghost      /* Ghost/outline button */
```

**Forms**
```css
.input-field    /* Text input and textarea styling */
.focus-ring     /* Consistent focus state */
```

**Cards**
```css
.card           /* Card container */
.shadow-soft    /* Soft drop shadow */
.shadow-soft-lg /* Large soft shadow */
.transition-smooth  /* Smooth transitions */
```

### Animations

```css
@keyframes fadeIn      /* Fade in animation */
@keyframes slideUp     /* Slide up animation */
@keyframes slideDown   /* Slide down animation */
@keyframes scaleIn     /* Scale in animation */
```

Usage:
```html
<div class="animate-fadeIn">Fades in</div>
<div class="animate-slideUp">Slides up</div>
```

---

## Type Definitions

**Location**: [lib/types.ts](lib/types.ts)

```typescript
interface Note {
  id: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

interface Card {
  id: string;
  title: string;
  description?: string;
  notes: Note[];
  createdAt: number;
  updatedAt: number;
}

interface Column {
  id: string;
  title: string;
  cards: Card[];
  order: number;
  createdAt: number;
  updatedAt: number;
}

interface BoardState {
  columns: Column[];
  lastUpdated: number;
}
```

---

## Performance Considerations

### Component Re-renders

- **Board**: Re-renders when state changes (all columns/cards)
- **Column**: Re-renders when its cards change
- **Card**: Re-renders when it's updated or drag state changes
- **Modal**: Only renders when isOpen is true

### Optimization Opportunities

For boards with 1000+ cards:

1. **Virtualization**
   ```typescript
   import { FixedSizeList } from 'react-window';
   ```

2. **Memoization**
   ```typescript
   const MemoCard = React.memo(Card);
   ```

3. **Split State**
   - Store by column to reduce re-render scope

4. **Lazy Loading**
   - Load columns on demand

---

## Testing Components

### Unit Testing Example

```typescript
import { render, screen } from '@testing-library/react';
import { Card } from '@/components/Card';

describe('Card', () => {
  const mockCard = {
    id: '1',
    title: 'Test Card',
    description: 'Test description',
    notes: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  it('renders card title', () => {
    render(
      <Card
        card={mockCard}
        onDelete={() => {}}
        onClick={() => {}}
      />
    );
    expect(screen.getByText('Test Card')).toBeInTheDocument();
  });
});
```

---

## Accessibility

Current support:
- ✓ Tab navigation
- ✓ Focus rings
- ✓ Semantic HTML

To improve:
- [ ] Add `role` attributes
- [ ] Add `aria-label` and `aria-describedby`
- [ ] Test with screen readers
- [ ] Keyboard shortcuts (e.g., Delete key)

Example:
```typescript
<button
  onClick={onDelete}
  aria-label="Delete card"
  role="button"
>
  <Trash2 size={16} />
</button>
```

---

## Extending Components

### Add Priority Field to Cards

1. Update type in [lib/types.ts](lib/types.ts)
2. Update form in [components/Column.tsx](components/Column.tsx)
3. Display in [components/Card.tsx](components/Card.tsx)
4. Update hook in [hooks/useBoardState.ts](hooks/useBoardState.ts)

### Add Due Dates

1. Add `dueDate?: number` to Card type
2. Add date picker in CardModal
3. Show in Card component or separate component

### Add Card Labels/Tags

1. Add `tags: string[]` to Card type
2. Display as badges in Card
3. Filter by tags in Board

---

This documentation should help you understand and extend the application. For more examples, see [EXAMPLES.md](EXAMPLES.md).
