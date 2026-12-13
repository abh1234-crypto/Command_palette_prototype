# Command Palette Prototype

A standalone, accessible React + TypeScript command palette prototype built for searching mock actions with full keyboard navigation, reusable datasets, and loading, empty, and error states.

## Features

- **Instant search**: Filters actions by `name`, `description`, `category`, and `keywords`.
- **Keyboard navigation**:
  - `ArrowDown` / `ArrowUp`: Move selection (with wrap-around)
  - `Home` / `End`: Jump to first / last action
  - `Enter`: Select the highlighted action and invoke `onSelect`
  - `Escape`: Clear search query and reset selection
  - `Ctrl+K` / `⌘+K` (demo shell): Focus the search input
- **UI States**: Normal, Loading (`loading`), Empty (no matches or empty `actions`), and Error (`error` + `onRetry`).
- **Accessibility**: `combobox` + `listbox` + `option` ARIA pattern, `aria-activedescendant`, `aria-live="polite"` status updates, `role="alert"` for errors, and unique IDs via `useId()`.
- **Input resilience**: Safely ignores malformed items in `actions` and handles whitespace-only or unmatched queries without console errors.

## Component API (`src/Commandpalette.tsx`)

### `Action`

```ts
export type Action = {
  id: string;
  name: string;
  description: string;
  category?: string;
  shortcut?: string;
  keywords?: string[];
};
```

### `CommandPaletteProps`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `actions` | `Action[]` | Required | Array of searchable actions |
| `onSelect` | `(action: Action) => void` | `undefined` | Called when an action is chosen via `Enter` or click |
| `loading` | `boolean` | `false` | Shows loading spinner and skeleton rows |
| `error` | `string \| null` | `null` | Displays an error alert when non-empty |
| `onRetry` | `() => void` | `undefined` | Optional retry button handler in error state |
| `title` | `string` | `"Quick actions"` | Heading shown at the top of the palette |
| `subtitle` | `string` | `"Search for an action, then choose it."` | Helper subtitle |
| `placeholder` | `string` | `'Try "settings"'` | Search input placeholder |
| `emptyMessage` | `string` | `"No actions found. Try another search."` | Message shown when search has no matches |
| `inputRef` | `Ref<HTMLInputElement>` | `undefined` | Optional ref to focus the search input |

## Integration Example

```tsx
import { CommandPalette, type Action } from "./Commandpalette.tsx";

const myActions: Action[] = [
  {
    id: "open-settings",
    name: "Open settings",
    description: "Adjust workspace preferences",
    category: "Preferences",
    shortcut: "Ctrl+,",
  },
];

export function Example() {
  return (
    <CommandPalette
      actions={myActions}
      title="Workspace commands"
      onSelect={(action) => console.log("Executed:", action.id)}
    />
  );
}
```

## Scripts

```bash
npm run dev     # Start Vite dev server
npm test        # Run Vitest unit & interaction tests
npm run lint    # Run oxlint
npm run build   # Type-check with tsc -b and build production bundle
```
