# Getting Started with the Kanban Board

## Quick Start (5 minutes)

### 1. Install and Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Understanding the Application

### Main Components

**[app/page.tsx](app/page.tsx)** - The entry point
- Loads board state from localStorage
- Provides initial default columns (TODO, In Progress, Completed)
- Syncs all state changes to localStorage automatically

**[components/Board.tsx](components/Board.tsx)** - Main kanban board
- Renders all columns
- Handles drag-and-drop logic
- Manages card modal interactions

**[components/Column.tsx](components/Column.tsx)** - Individual column
- Add/rename/delete columns
- Add cards to columns
- Column header with edit controls

**[components/Card.tsx](components/Card.tsx)** - Task card
- Displays card title and description
- Shows note count badge
- Click to open details modal

**[components/CardModal.tsx](components/CardModal.tsx)** - Card details panel
- Edit card title and description
- View and manage notes
- Shows creation/update timestamps

**[components/NotesList.tsx](components/NotesList.tsx)** - Notes management
- Add new notes to cards
- Edit existing notes
- Delete notes

### Hooks

**[hooks/useLocalStorage.ts](hooks/useLocalStorage.ts)**
```typescript
const [value, setValue, isLoaded] = useLocalStorage(key, initialValue)
```
- Manages localStorage with React state
- Automatically syncs changes to localStorage
- Returns loading state to prevent hydration issues

**[hooks/useBoardState.ts](hooks/useBoardState.ts)**
```typescript
const {
  state,           // Current board state
  addColumn,       // Add new column
  updateColumn,    // Rename column
  deleteColumn,    // Remove column
  addCard,         // Create card
  updateCard,      // Edit card
  deleteCard,      // Remove card
  moveCard,        // Move card between columns
  addNote,         // Add note to card
  updateNote,      // Edit note
  deleteNote       // Remove note
} = useBoardState(initialState)
```
- Centralized state management
- All operations are immutable
- Automatically updates `lastUpdated` timestamp

### Styling

**[app/globals.css](app/globals.css)**
- Global styles and custom Tailwind components
- `@layer components` for reusable button and input styles
- Custom animations (fadeIn, slideUp, scaleIn)
- Custom shadow classes

**[tailwind.config.ts](tailwind.config.ts)**
- Custom color palette (primary, secondary, accent)
- Extended animations and keyframes
- Custom border radius and shadow values

## Key Features Explained

### Drag and Drop
Uses native HTML5 drag-and-drop API:
```typescript
// In Board.tsx
onDragStart={(e) => setDraggedCardId(cardId)}
onDrop={(e) => onMoveCard(cardId, fromId, toId)}
```

### Local Storage
The entire board state is saved to `localStorage['kanban-board-state']`:
```typescript
// Default structure
{
  columns: [
    {
      id: "col-1",
      title: "TODO",
      cards: [
        {
          id: "card-1",
          title: "Build feature",
          description: "Add dark mode",
          notes: [
            {
              id: "note-1",
              content: "Use CSS variables",
              createdAt: 1699459200000,
              updatedAt: 1699459200000
            }
          ],
          createdAt: 1699459200000,
          updatedAt: 1699459200000
        }
      ],
      order: 0,
      createdAt: 1699459200000,
      updatedAt: 1699459200000
    }
  ],
  lastUpdated: 1699459200000
}
```

### Animations
Smooth animations using Tailwind classes:
- `animate-fadeIn` - Modal and backdrop fade in
- `animate-slideUp` - Cards slide up on creation
- `animate-scaleIn` - Modals scale in
- `transition-smooth` - All interactive elements

## Common Customizations

### Change Default Columns

Edit [app/page.tsx](app/page.tsx):
```typescript
const DEFAULT_STATE: BoardState = {
  columns: [
    {
      id: "col-1",
      title: "Backlog",  // Changed
      cards: [],
      order: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    // ... add more columns
  ],
  lastUpdated: Date.now(),
};
```

### Change Color Scheme

Edit [tailwind.config.ts](tailwind.config.ts):
```typescript
colors: {
  primary: {
    50: "#YOUR_COLOR",
    // ... other shades
  },
  secondary: { /* ... */ },
  accent: { /* ... */ },
}
```

Then update button classes in components to use the new colors.

### Add Custom Animations

Edit [app/globals.css](app/globals.css):
```css
@keyframes myAnimation {
  0% { /* start */ }
  100% { /* end */ }
}

@layer components {
  .animate-custom {
    @apply animate-[myAnimation_0.3s_ease-out];
  }
}
```

### Modify Card Layout

Edit [components/Card.tsx](components/Card.tsx):
```typescript
export function Card({ card, onDelete, onClick, isDragging }: CardProps) {
  return (
    <div className="card p-4 cursor-move">
      {/* Add more fields here */}
      {card.priority && (
        <span className="text-xs font-bold text-red-600">{card.priority}</span>
      )}
    </div>
  );
}
```

### Extend Card Type

Edit [lib/types.ts](lib/types.ts):
```typescript
export interface Card {
  id: string;
  title: string;
  description?: string;
  priority?: "low" | "medium" | "high";  // Add new field
  notes: Note[];
  createdAt: number;
  updatedAt: number;
}
```

Then update forms and the `useBoardState` hook accordingly.

## Development Tips

### Debugging State

In browser DevTools Console:
```javascript
// View current board state
console.log(JSON.parse(localStorage.getItem('kanban-board-state')))

// Clear all data
localStorage.removeItem('kanban-board-state')
window.location.reload()
```

### Testing Drag and Drop

Use Chrome DevTools to:
1. Open Elements tab
2. Hover over a card to see the draggable area
3. Check computed styles to verify drag cursor styles

### Performance Tips

- The entire board is re-rendered on state changes (acceptable for small boards)
- For 1000+ cards, consider:
  - Virtualization (windowing)
  - Splitting state by column
  - Using useMemo for expensive computations

### Accessibility

Currently supports:
- Keyboard Tab navigation
- Focus rings on interactive elements
- ARIA labels on buttons

To improve:
- Add `role="button"` to clickable divs
- Add `aria-label` attributes
- Test with screen readers

## Deployment

### Build for Production

```bash
npm run build
npm start
```

### Deploy to Vercel (Recommended)

```bash
npm i -g vercel
vercel
```

Follow the prompts to connect your Git repository.

### Deploy to Other Platforms

The app is a standard Next.js app that can deploy to:
- Netlify
- GitHub Pages
- AWS Amplify
- Self-hosted servers

Just run `npm run build` and serve the `.next` folder.

## Troubleshooting

### "Hydration mismatch" errors

This occurs when localStorage isn't loaded yet. The code handles this with `isLoaded`:
```typescript
if (!isLoaded) {
  return <LoadingState />
}
```

### Drag and drop not working

Check that:
1. `draggable={true}` is set on draggable elements
2. `onDragStart` and `onDrop` handlers are attached
3. `e.preventDefault()` is called in `onDragOver`

### Styles not applying

1. Check that Tailwind CSS is built (`npm run build`)
2. Clear browser cache (Ctrl+Shift+Delete)
3. Verify class names match `tailwind.config.ts`

### localStorage not persisting

Check:
1. Browser allows localStorage (not in private mode)
2. Storage limit not exceeded (usually 5-10MB)
3. Check DevTools > Application > Storage

## Next Steps

1. **Add Features**: Priority levels, due dates, labels
2. **Backend Integration**: Connect to Supabase or Firebase
3. **Collaboration**: Real-time updates with WebSockets
4. **Export**: Save/download board as JSON or PDF
5. **Dark Mode**: Toggle between light and dark themes

Happy building! 🚀
