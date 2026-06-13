"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { cx } from "@/lib/utils";

type ThemeMode = "dark" | "light" | "system";

const modes: { mode: ThemeMode; label: string; icon: typeof Moon }[] = [
  { mode: "dark", label: "Dark", icon: Moon },
  { mode: "light", label: "Light", icon: Sun },
  { mode: "system", label: "System", icon: Monitor }
];

function applyTheme(mode: ThemeMode) {
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  const shouldLight = mode === "light" || (mode === "system" && prefersLight);
  document.body.classList.toggle("light", shouldLight);
}

export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>("dark");

  useEffect(() => {
    const stored = (localStorage.getItem("visioncraft-theme") as ThemeMode | null) ?? "dark";
    setMode(stored);
    applyTheme(stored);

    const media = window.matchMedia("(prefers-color-scheme: light)");
    const listener = () => applyTheme(stored);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  const setTheme = (nextMode: ThemeMode) => {
    setMode(nextMode);
    localStorage.setItem("visioncraft-theme", nextMode);
    applyTheme(nextMode);
  };

  return (
    <div className="flex items-center rounded-lg border border-white/10 bg-white/5 p-1">
      {modes.map((item) => {
        const Icon = item.icon;
        const active = item.mode === mode;
        return (
          <button
            key={item.mode}
            type="button"
            title={`${item.label} theme`}
            aria-label={`${item.label} theme`}
            onClick={() => setTheme(item.mode)}
            className={cx(
              "focus-ring grid h-9 w-9 place-items-center rounded-md text-sm text-white/70 transition hover:text-white",
              active && "bg-white/12 text-white shadow-insetline"
            )}
          >
            <Icon className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}
