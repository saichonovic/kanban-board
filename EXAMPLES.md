# Code Examples and Usage Patterns

## Using the Board Hook

### Basic Setup

```typescript
// In your component
import { useBoardState } from "@/hooks/useBoardState";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { BoardState } from "@/lib/types";

export function MyBoard() {
  const [boardData, setBoardData] = useLocalStorage<BoardState>(
    "my-board",
    { columns: [], lastUpdated: Date.now() }
  );

  const { state, addColumn, addCard } = useBoardState(boardData);

  // State is now reactive and synced to localStorage
  return (
    <div>
      {state.columns.map(col => (
        <div key={col.id}>{col.title}</div>
      ))}
    </div>
  );
}
```

## Column Operations

### Add Column

```typescript
const handleAddColumn = () => {
  addColumn("My New Column");
};
```

### Rename Column

```typescript
const handleRenameColumn = (columnId: string, newTitle: string) => {
  updateColumn(columnId, { title: newTitle });
};
```

### Delete Column

```typescript
const handleDeleteColumn = (columnId: string) => {
  deleteColumn(columnId);
};
```

### Get Column by ID

```typescript
const getColumn = (columnId: string) => {
  return state.columns.find(col => col.id === columnId);
};

const myColumn = getColumn("col-1");
console.log(myColumn?.title); // "TODO"
```

## Card Operations

### Add Card

```typescript
const handleAddCard = (columnId: string) => {
  addCard(columnId, "New Task", "This is a task description");
};
```

### Update Card

```typescript
const handleUpdateCard = (columnId: string, cardId: string) => {
  updateCard(columnId, cardId, {
    title: "Updated Title",
    description: "Updated description"
  });
};
```

### Delete Card

```typescript
const handleDeleteCard = (columnId: string, cardId: string) => {
  deleteCard(columnId, cardId);
};
```

### Move Card Between Columns

```typescript
const handleMoveCard = () => {
  moveCard("card-1", "col-1", "col-2", 0); // Move to beginning of col-2
};
```

### Find Card

```typescript
const findCard = (cardId: string) => {
  for (const column of state.columns) {
    const card = column.cards.find(c => c.id === cardId);
    if (card) return card;
  }
  return null;
};

const card = findCard("card-1");
```

## Note Operations

### Add Note to Card

```typescript
const handleAddNote = (columnId: string, cardId: string) => {
  const noteContent = "This is my note";
  addNote(columnId, cardId, noteContent);
};
```

### Update Note

```typescript
const handleUpdateNote = (
  columnId: string,
  cardId: string,
  noteId: string
) => {
  updateNote(columnId, cardId, noteId, "Updated note content");
};
```

### Delete Note

```typescript
const handleDeleteNote = (
  columnId: string,
  cardId: string,
  noteId: string
) => {
  deleteNote(columnId, cardId, noteId);
};
```

### Count Notes on Card

```typescript
const countNotes = (cardId: string) => {
  for (const column of state.columns) {
    const card = column.cards.find(c => c.id === cardId);
    if (card) return card.notes.length;
  }
  return 0;
};

console.log(countNotes("card-1")); // 3
```

## Advanced Examples

### Search Cards Across All Columns

```typescript
function searchCards(query: string) {
  const results = [];

  for (const column of state.columns) {
    const matching = column.cards.filter(
      card => card.title.toLowerCase().includes(query.toLowerCase())
    );
    results.push(...matching);
  }

  return results;
}

const results = searchCards("bug");
console.log(results); // Array of matching cards
```

### Export Board as JSON

```typescript
function exportBoard() {
  const json = JSON.stringify(state, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `board-${new Date().toISOString()}.json`;
  link.click();
}
```

### Import Board from JSON

```typescript
function importBoard(file: File) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const imported = JSON.parse(e.target?.result as string);
      setBoardData(imported);
    } catch (error) {
      console.error("Invalid JSON file", error);
    }
  };
  reader.readAsText(file);
}
```

### Get Board Statistics

```typescript
function getBoardStats() {
  const totalColumns = state.columns.length;
  const totalCards = state.columns.reduce(
    (sum, col) => sum + col.cards.length,
    0
  );
  const totalNotes = state.columns.reduce(
    (sum, col) =>
      sum + col.cards.reduce((noteSum, card) => noteSum + card.notes.length, 0),
    0
  );

  return {
    columns: totalColumns,
    cards: totalCards,
    notes: totalNotes,
    averageNotesPerCard: (totalNotes / totalCards).toFixed(2)
  };
}

const stats = getBoardStats();
// { columns: 3, cards: 15, notes: 42, averageNotesPerCard: '2.80' }
```

### Clone a Card

```typescript
function cloneCard(columnId: string, cardId: string) {
  const card = state.columns
    .find(c => c.id === columnId)
    ?.cards.find(c => c.id === cardId);

  if (card) {
    addCard(columnId, `${card.title} (Copy)`, card.description);
  }
}
```

### Bulk Move Cards

```typescript
function moveAllCards(fromColumnId: string, toColumnId: string) {
  const fromColumn = state.columns.find(c => c.id === fromColumnId);

  if (fromColumn) {
    fromColumn.cards.forEach((card, index) => {
      moveCard(card.id, fromColumnId, toColumnId, index);
    });
  }
}
```

### Filter Cards by Note Count

```typescript
function getCardsWithNotes(minNotes: number = 1) {
  const results = [];

  for (const column of state.columns) {
    const matching = column.cards.filter(
      card => card.notes.length >= minNotes
    );
    results.push(...matching);
  }

  return results;
}

const withNotes = getCardsWithNotes(2);
console.log(withNotes); // Cards with 2+ notes
```

### Get Recently Updated Items

```typescript
function getRecentlyUpdated(hours: number = 24) {
  const cutoff = Date.now() - hours * 60 * 60 * 1000;
  const results = {
    columns: state.columns.filter(c => c.updatedAt > cutoff),
    cards: [],
    notes: []
  };

  for (const column of state.columns) {
    const cards = column.cards.filter(c => c.updatedAt > cutoff);
    results.cards.push(...cards);

    for (const card of column.cards) {
      const notes = card.notes.filter(n => n.updatedAt > cutoff);
      results.notes.push(...notes);
    }
  }

  return results;
}

const recent = getRecentlyUpdated(24);
console.log(recent);
```

## Custom Hooks Using the Board State

### useSearch

```typescript
import { useState, useMemo } from "react";

function useCardSearch(state: BoardState) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    if (!query) return [];

    return state.columns.flatMap(col =>
      col.cards.filter(card =>
        card.title.toLowerCase().includes(query.toLowerCase()) ||
        card.description?.toLowerCase().includes(query.toLowerCase())
      )
    );
  }, [query, state.columns]);

  return { query, setQuery, results };
}
```

### useCardFilters

```typescript
function useCardFilters(state: BoardState) {
  const [filters, setFilters] = useState({
    hasNotes: false,
    minNotes: 0,
    columnId: null as string | null
  });

  const filtered = useMemo(() => {
    let results = state.columns.flatMap(col => col.cards);

    if (filters.columnId) {
      const col = state.columns.find(c => c.id === filters.columnId);
      results = col?.cards || [];
    }

    if (filters.hasNotes) {
      results = results.filter(card => card.notes.length >= filters.minNotes);
    }

    return results;
  }, [filters, state.columns]);

  return { filters, setFilters, filtered };
}
```

## React Component Patterns

### Reusable Card Form

```typescript
interface CardFormProps {
  onSubmit: (title: string, description: string) => void;
  isLoading?: boolean;
}

export function CardForm({ onSubmit, isLoading }: CardFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onSubmit(title, description);
      setTitle("");
      setDescription("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Card title..."
        className="input-field"
        disabled={isLoading}
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)..."
        className="input-field"
        rows={3}
        disabled={isLoading}
      />
      <button type="submit" disabled={!title.trim() || isLoading}>
        {isLoading ? "Creating..." : "Create Card"}
      </button>
    </form>
  );
}
```

### Reusable Confirmation Dialog

```typescript
interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  onConfirm,
  onCancel,
  isLoading
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onCancel} title={title}>
      <p className="text-gray-700 mb-6">{description}</p>
      <div className="flex gap-3 justify-end">
        <button
          onClick={onCancel}
          className="btn-ghost"
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="btn-primary bg-red-600 hover:bg-red-700"
          disabled={isLoading}
        >
          {isLoading ? "Deleting..." : "Delete"}
        </button>
      </div>
    </Modal>
  );
}
```

These examples should cover most common use cases. Feel free to adapt them for your specific needs!
