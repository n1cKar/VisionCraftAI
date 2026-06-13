"use client";

import { useEffect } from "react";

type ShortcutMap = {
  onProcess?: () => void;
  onSave?: () => void;
  onWireframe?: () => void;
  onTexture?: () => void;
  onExportObj?: () => void;
};

export function useKeyboardShortcuts(shortcuts: ShortcutMap) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.tagName === "SELECT") {
        return;
      }

      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && key === "enter") {
        event.preventDefault();
        shortcuts.onProcess?.();
      }
      if ((event.ctrlKey || event.metaKey) && key === "s") {
        event.preventDefault();
        shortcuts.onSave?.();
      }
      if (key === "w") {
        shortcuts.onWireframe?.();
      }
      if (key === "t") {
        shortcuts.onTexture?.();
      }
      if ((event.ctrlKey || event.metaKey) && key === "e") {
        event.preventDefault();
        shortcuts.onExportObj?.();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [shortcuts]);
}
