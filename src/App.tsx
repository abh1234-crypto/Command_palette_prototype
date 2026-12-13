import { useEffect, useRef, useState } from "react";
import { CommandPalette, type Action } from "./Commandpalette.tsx";
import { browserActions, editorActions } from "./mockActions.ts";
import "./App.css";

type DatasetKey = "editor" | "browser";
type DemoMode = "normal" | "loading" | "empty" | "error";

export function App() {
  const [dataset, setDataset] = useState<DatasetKey>("editor");
  const [mode, setMode] = useState<DemoMode>("normal");
  const [lastSelected, setLastSelected] = useState<Action | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleGlobalShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleGlobalShortcut);
    return () => window.removeEventListener("keydown", handleGlobalShortcut);
  }, []);

  const activeActions =
    mode === "empty"
      ? []
      : dataset === "editor"
        ? editorActions
        : browserActions;

  const paletteTitle =
    dataset === "editor" ? "Editor commands" : "Browser commands";

  return (
    <main className="demo-shell">
      <header className="demo-hero">
        <h1>Command Palette Prototype</h1>
        <p>
          Standalone, keyboard-accessible command palette with instant search,
          reusable datasets, and loading, empty, and error states. Press{" "}
          <kbd>Ctrl</kbd> + <kbd>K</kbd> (or <kbd>⌘</kbd> + <kbd>K</kbd>) to
          focus search.
        </p>
      </header>

      <section className="demo-controls" aria-label="Prototype controls">
        <div className="control-group">
          <span className="control-label">Dataset</span>
          <div className="pill-row" role="group" aria-label="Select dataset">
            <button
              type="button"
              className={dataset === "editor" ? "pill active" : "pill"}
              onClick={() => setDataset("editor")}
            >
              Editor actions ({editorActions.length})
            </button>
            <button
              type="button"
              className={dataset === "browser" ? "pill active" : "pill"}
              onClick={() => setDataset("browser")}
            >
              Browser actions ({browserActions.length})
            </button>
          </div>
        </div>

        <div className="control-group">
          <span className="control-label">UI State</span>
          <div className="pill-row" role="group" aria-label="Simulate UI state">
            {(["normal", "loading", "empty", "error"] as const).map((state) => (
              <button
                key={state}
                type="button"
                className={mode === state ? "pill active" : "pill"}
                onClick={() => setMode(state)}
              >
                {state[0].toUpperCase() + state.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </section>

      <CommandPalette
        actions={activeActions}
        loading={mode === "loading"}
        error={
          mode === "error"
            ? "Simulated network error while fetching command list."
            : null
        }
        onRetry={() => setMode("normal")}
        onSelect={(action) => setLastSelected(action)}
        title={paletteTitle}
        subtitle="Filter mock commands by name, description, category, or keyword."
        inputRef={inputRef}
      />

      {lastSelected && (
        <aside className="selection-log" aria-live="polite">
          <strong>Last executed:</strong> {lastSelected.name}{" "}
          <span className="selection-id">({lastSelected.id})</span>
        </aside>
      )}
    </main>
  );
}

export default App;
