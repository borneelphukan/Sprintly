import { Icon } from "./icon";
import React, { useEffect, useRef, useState } from "react";
import { cn } from "../utils";

type Props = {
  value: string;
  placeholder?: string;
  mode?: "table" | "type";
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  alwaysExpanded?: boolean;
};

/**
 * A page can mount more than one SearchBar (table toolbar, task board, ...).
 * Only the first mounted instance answers the global shortcut so a single
 * Cmd/Ctrl+K does not expand every search field at once.
 */
const shortcutOpeners = new Set<() => void>();
let shortcutListenerAttached = false;

const shortcutHandler = (event: KeyboardEvent) => {
  if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") {
    return;
  }
  const [firstOpener] = shortcutOpeners;
  if (!firstOpener) return;
  event.preventDefault();
  firstOpener();
};

const registerShortcut = (open: () => void) => {
  shortcutOpeners.add(open);
  if (!shortcutListenerAttached) {
    document.addEventListener("keydown", shortcutHandler);
    shortcutListenerAttached = true;
  }

  return () => {
    shortcutOpeners.delete(open);
    if (shortcutOpeners.size === 0 && shortcutListenerAttached) {
      document.removeEventListener("keydown", shortcutHandler);
      shortcutListenerAttached = false;
    }
  };
};

const SearchBar = ({
  value,
  placeholder = "",
  mode,
  onChange,
  className,
  alwaysExpanded = false,
}: Props) => {
  if (mode === "table" && !placeholder) {
    throw new Error(
      "The 'placeholder' parameter is mandatory when 'mode' is set to 'table'.",
    );
  }

  if (mode === "type" && !placeholder) {
    placeholder = "Search";
  }

  // Start expanded when there is already a search value (e.g. a restored
  // filter), otherwise sit collapsed as just the unrolling icon.
  const [expanded, setExpanded] = useState(() => alwaysExpanded || value.length > 0);
  const [shortcutLabel, setShortcutLabel] = useState("⌘K");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Resolve the platform after mount to avoid SSR/hydration mismatches.
    const isApple =
      typeof navigator !== "undefined" &&
      /Mac|iPhone|iPad|iPod/.test(navigator.platform);
    setShortcutLabel(isApple ? "⌘K" : "Ctrl K");
  }, []);

  useEffect(() => registerShortcut(() => setExpanded(true)), []);

  useEffect(() => {
    if (!expanded) return;
    const timeout = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(timeout);
  }, [expanded]);

  const clearValue = () => {
    // `onChange` is the public API and expects a change event. Emit an
    // equivalent one so callers can clear the query when we roll back up.
    onChange({
      target: { value: "" },
    } as React.ChangeEvent<HTMLInputElement>);
  };

  const collapse = (clear = true) => {
    if (alwaysExpanded) return;
    if (clear && value) clearValue();
    setExpanded(false);
  };

  const toggle = () => {
    if (alwaysExpanded) {
      inputRef.current?.focus();
      return;
    }
    if (expanded) {
      collapse();
    } else {
      setExpanded(true);
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    const nextFocus = event.relatedTarget as Node | null;
    if (containerRef.current?.contains(nextFocus)) return;
    // Keep the field open while it still holds a search term.
    if (!value && !alwaysExpanded) setExpanded(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      if (alwaysExpanded) {
        if (value) clearValue();
        inputRef.current?.blur();
        return;
      }
      collapse();
      inputRef.current?.blur();
    }
  };

  const showShortcutHint = expanded && value.length === 0 && !alwaysExpanded;

  return (
    <div
      ref={containerRef}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      data-state={expanded ? "open" : "closed"}
      className={cn(
        "group relative inline-flex h-10 items-center overflow-hidden rounded-full border border-neutral-200 bg-white shadow-sm",
        "transition-[width,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.33,1.4,0.6,1)]",
        "focus-within:border-brand-mute-green dark:border-gray-200 dark:bg-gray-700",
        expanded ? "w-64 max-w-full" : "w-10",
        className,
      )}
    >
      <button
        type="button"
        aria-label={expanded ? "Close search" : "Open search"}
        aria-expanded={expanded}
        onClick={toggle}
        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center text-neutral-500 transition-colors hover:text-brand-mute-green dark:text-neutral-400 dark:hover:text-brand-mute-green"
      >
        <Icon type="search" className="size-5" />
      </button>

      <input
        ref={inputRef}
        type="text"
        value={value}
        placeholder={expanded ? placeholder : ""}
        tabIndex={expanded ? 0 : -1}
        onChange={onChange}
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent pr-16 text-sm text-neutral-900 outline-none",
          "placeholder-neutral-400 dark:text-neutral-100 dark:placeholder-neutral-600",
          "transition-opacity duration-300 ease-out",
          expanded ? "opacity-100 delay-150" : "pointer-events-none opacity-0",
        )}
      />

      <kbd
        aria-hidden={!showShortcutHint}
        className={cn(
          "pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 font-sans text-[10px] font-medium leading-none text-neutral-400",
          "dark:border-gray-600 dark:bg-gray-800 dark:text-neutral-500",
          "transition-opacity duration-200",
          showShortcutHint ? "opacity-100" : "opacity-0",
        )}
      >
        {shortcutLabel}
      </kbd>
    </div>
  );
};

export { SearchBar };
