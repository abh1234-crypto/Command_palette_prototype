import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommandPalette, type Action } from "./Commandpalette.tsx";
import { browserActions, editorActions } from "./mockActions.ts";

afterEach(() => {
  cleanup();
});

describe("CommandPalette", () => {
  it("renders actions and filters by name, description, category, and keywords", async () => {
    const user = userEvent.setup();
    render(<CommandPalette actions={editorActions} />);

    const input = screen.getByRole("combobox", { name: /search actions/i });
    expect(screen.getAllByRole("option")).toHaveLength(editorActions.length);

    // Filter by name
    await user.type(input, "settings");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByText("Open settings")).toBeInTheDocument();

    // Filter by keyword ("prettier")
    await user.clear(input);
    await user.type(input, "prettier");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByText("Format document")).toBeInTheDocument();

    // Whitespace-only query shows all actions
    await user.clear(input);
    await user.type(input, "   ");
    expect(screen.getAllByRole("option")).toHaveLength(editorActions.length);
  });

  it("supports keyboard navigation (ArrowDown, ArrowUp, Home, End, Enter, Escape)", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<CommandPalette actions={editorActions} onSelect={onSelect} />);

    const input = screen.getByRole("combobox", { name: /search actions/i });
    await user.click(input);

    // Initially first item is selected
    const options = () => screen.getAllByRole("option");
    expect(options()[0]).toHaveAttribute("aria-selected", "true");

    // ArrowDown moves to second item
    await user.keyboard("{ArrowDown}");
    expect(options()[1]).toHaveAttribute("aria-selected", "true");

    // End jumps to last item
    await user.keyboard("{End}");
    expect(options()[editorActions.length - 1]).toHaveAttribute(
      "aria-selected",
      "true"
    );

    // ArrowDown wraps around to first item
    await user.keyboard("{ArrowDown}");
    expect(options()[0]).toHaveAttribute("aria-selected", "true");

    // ArrowUp wraps around to last item
    await user.keyboard("{ArrowUp}");
    expect(options()[editorActions.length - 1]).toHaveAttribute(
      "aria-selected",
      "true"
    );

    // Home jumps back to first item
    await user.keyboard("{Home}");
    expect(options()[0]).toHaveAttribute("aria-selected", "true");

    // Enter selects active item and fires onSelect
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(editorActions[0]);
    expect(
      screen.getByText(`Selected: ${editorActions[0].name}`)
    ).toBeInTheDocument();

    // Escape clears query and status message
    await user.type(input, "settings");
    await user.keyboard("{Escape}");
    expect(input).toHaveValue("");
    expect(screen.getAllByRole("option")).toHaveLength(editorActions.length);
  });

  it("supports mouse click selection", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<CommandPalette actions={editorActions} onSelect={onSelect} />);

    await user.click(screen.getByRole("button", { name: /Open settings/i }));
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "settings", name: "Open settings" })
    );
  });

  it("renders empty state for unmatched queries and allows resetting search", async () => {
    const user = userEvent.setup();
    render(<CommandPalette actions={editorActions} />);

    const input = screen.getByRole("combobox", { name: /search actions/i });
    await user.type(input, "nonexistent-command-xyz");

    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(
      screen.getByText(/No actions found\. Try another search\./i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Reset search/i }));
    expect(input).toHaveValue("");
    expect(screen.getAllByRole("option")).toHaveLength(editorActions.length);
  });

  it("renders empty state when actions array is empty", () => {
    render(<CommandPalette actions={[]} />);
    expect(
      screen.getByText(/No actions are currently available\./i)
    ).toBeInTheDocument();
  });

  it("renders loading state with accessible status and disabled input", () => {
    render(<CommandPalette actions={editorActions} loading />);
    const input = screen.getByRole("combobox", { name: /search actions/i });
    expect(input).toBeDisabled();
    expect(screen.getByText(/Loading actions/i)).toBeInTheDocument();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("renders error state with retry callback", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <CommandPalette
        actions={editorActions}
        error="Failed to fetch commands"
        onRetry={onRetry}
      />
    );

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Unable to load actions");
    expect(alert).toHaveTextContent("Failed to fetch commands");

    await user.click(screen.getByRole("button", { name: /Try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("handles malformed action items gracefully without console errors", () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const malformed = [
      null,
      { id: "", name: "Missing id", description: "bad" },
      { id: "valid-1", name: "Valid action", description: "Works properly" },
    ] as unknown as Action[];

    render(<CommandPalette actions={malformed} />);
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByText("Valid action")).toBeInTheDocument();
    expect(consoleErrorSpy).not.toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });

  it("can be reused with a second dataset (browserActions)", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <CommandPalette
        actions={browserActions}
        title="Browser commands"
        onSelect={onSelect}
      />
    );

    expect(
      screen.getByRole("heading", { name: "Browser commands" })
    ).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(browserActions.length);

    const input = screen.getByRole("combobox", { name: /search actions/i });
    await user.type(input, "bookmarks");
    await user.keyboard("{Enter}");

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "bookmarks", name: "Search bookmarks" })
    );
  });
});
