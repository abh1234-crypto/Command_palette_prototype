import { useId, useState, type KeyboardEvent, type Ref } from "react";
import "./Commandpalette.css";

/**
 * Represents a single executable command in the CommandPalette.
 */
export type Action = {
  /** Unique identifier for the action. */
  id: string;
  /** Primary display label for the action. */
  name: string;
  /** Short explanation of what the action does. */
  description: string;
  /** Optional group/category badge (e.g., "Editor", "Navigation"). */
  category?: string;
  /** Optional keyboard shortcut hint (e.g., "⌘K", "Ctrl+S"). */
  shortcut?: string;
  /** Optional extra search terms that match this action. */
  keywords?: string[];
};

/**
 * Props for the standalone reusable CommandPalette component.
 */
export type CommandPaletteProps = {
  /** List of actions to search and select from. */
  actions: Action[];
  /** Optional callback invoked when an action is selected via Enter or click. */
  onSelect?: (action: Action) => void;
  /** Displays a loading state instead of results when true. */
  loading?: boolean;
  /** Displays an error alert when a non-empty error message is provided. */
  error?: string | null;
  /** Optional retry handler shown when `error` is set. */
  onRetry?: () => void;
  /** Heading displayed at the top of the palette. */
  title?: string;
  /** Helper subtitle displayed below the heading. */
  subtitle?: string;
  /** Placeholder text for the search input. */
  placeholder?: string;
  /** Message displayed when no actions match the current query. */
  emptyMessage?: string;
  /** Optional ref forwarded to the search input element. */
  inputRef?: Ref<HTMLInputElement>;
};

function isValidAction(item: unknown): item is Action {
  if (!item || typeof item !== "object") return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    candidate.id.trim().length > 0 &&
    typeof candidate.name === "string" &&
    candidate.name.trim().length > 0 &&
    typeof candidate.description === "string"
  );
}

/**
 * Standalone, accessible command palette with instant search, keyboard
 * navigation, and loading, empty, and error states.
 */
export function CommandPalette({
  actions,
  onSelect,
  loading = false,
  error = null,
  onRetry,
  title = "Quick actions",
  subtitle = "Search for an action, then choose it.",
  placeholder = 'Try "settings"',
  emptyMessage = "No actions found. Try another search.",
  inputRef,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [message, setMessage] = useState("");

  const baseId = useId();
  const searchId = `${baseId}-search`;
  const listboxId = `${baseId}-results`;

  const safeActions = Array.isArray(actions) ? actions.filter(isValidAction) : [];
  const normalizedQuery = query.trim().toLowerCase();

  const results = safeActions.filter((action) => {
    if (!normalizedQuery) return true;
    const searchable = [
      action.name,
      action.description,
      action.category ?? "",
      ...(Array.isArray(action.keywords) ? action.keywords : []),
    ]
      .join(" ")
      .toLowerCase();
    return searchable.includes(normalizedQuery);
  });

  const activeIndex =
    results.length > 0 ? Math.min(selectedIndex, results.length - 1) : -1;
  const activeAction = activeIndex >= 0 ? results[activeIndex] : undefined;
  const activeOptionId = activeAction
    ? `${listboxId}-option-${activeAction.id}`
    : undefined;

  function selectAction(action: Action) {
    setMessage(`Selected: ${action.name}`);
    onSelect?.(action);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setQuery("");
      setSelectedIndex(0);
      setMessage("");
      return;
    }

    if (loading || error || results.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Home") {
      event.preventDefault();
      setSelectedIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setSelectedIndex(results.length - 1);
    } else if (event.key === "Enter" && activeAction) {
      event.preventDefault();
      selectAction(activeAction);
    }
  }

  function handleSearchChange(value: string) {
    setQuery(value);
    setSelectedIndex(0);
    setMessage("");
  }

  function handleClear() {
    setQuery("");
    setSelectedIndex(0);
    setMessage("");
  }

  const hasError = typeof error === "string" && error.trim().length > 0;
  const showResults = !loading && !hasError && results.length > 0;
  const showEmpty = !loading && !hasError && results.length === 0;

  return (
    <section
      className="palette"
      aria-label={title}
      aria-busy={loading ? "true" : undefined}
    >
      <header className="palette-header">
        <div>
          <h2>{title}</h2>
          <p className="hint">{subtitle}</p>
        </div>
        {!loading && !hasError && (
          <span className="count-badge" aria-label={`${results.length} actions available`}>
            {results.length} {results.length === 1 ? "action" : "actions"}
          </span>
        )}
      </header>

      <label htmlFor={searchId}>Search actions</label>
      <div className="search-row">
        <input
          ref={inputRef}
          id={searchId}
          type="search"
          role="combobox"
          value={query}
          onChange={(event) => handleSearchChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-autocomplete="list"
          aria-expanded={showResults}
          aria-controls={listboxId}
          aria-activedescendant={showResults ? activeOptionId : undefined}
          disabled={loading}
        />
        {query.length > 0 && !loading && (
          <button
            type="button"
            className="clear-btn"
            onClick={handleClear}
            aria-label="Clear search"
          >
            Clear
          </button>
        )}
      </div>

      {loading && (
        <div className="state-box loading-state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <span>Loading actions…</span>
          <div className="skeleton-list" aria-hidden="true">
            <div className="skeleton-row" />
            <div className="skeleton-row" />
            <div className="skeleton-row" />
          </div>
        </div>
      )}

      {!loading && hasError && (
        <div className="state-box error-state" role="alert">
          <p className="error-title">Unable to load actions</p>
          <p className="error-detail">{error}</p>
          {onRetry && (
            <button type="button" className="retry-btn" onClick={onRetry}>
              Try again
            </button>
          )}
        </div>
      )}

      {showResults && (
        <ul id={listboxId} role="listbox" aria-label="Actions">
          {results.map((action, index) => {
            const isSelected = index === activeIndex;
            const optionId = `${listboxId}-option-${action.id}`;
            return (
              <li
                key={action.id}
                id={optionId}
                role="option"
                aria-selected={isSelected}
              >
                <button
                  type="button"
                  tabIndex={-1}
                  className={isSelected ? "action selected" : "action"}
                  onClick={() => {
                    setSelectedIndex(index);
                    selectAction(action);
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <span className="action-main">
                    <strong>{action.name}</strong>
                    <span className="action-desc">{action.description}</span>
                  </span>
                  {(action.category || action.shortcut) && (
                    <span className="action-meta">
                      {action.category && (
                        <span className="category-pill">{action.category}</span>
                      )}
                      {action.shortcut && (
                        <kbd className="shortcut-kbd">{action.shortcut}</kbd>
                      )}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {showEmpty && (
        <div className="state-box empty-state" role="status" aria-live="polite">
          <p className="empty">
            {safeActions.length === 0
              ? "No actions are currently available."
              : emptyMessage}
          </p>
          {query.length > 0 && (
            <button type="button" className="retry-btn" onClick={handleClear}>
              Reset search
            </button>
          )}
        </div>
      )}

      <p className="hint footer-status" role="status" aria-live="polite">
        {message || "Use ↑ and ↓ to move, Enter to select, Esc to clear."}
      </p>
    </section>
  );
}
