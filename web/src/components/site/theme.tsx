"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const THEMES = [
  ["system", "System", Monitor],
  ["light", "Light", Sun],
  ["dark", "Dark", Moon],
] as const;

export function ThemeSwitch() {
  const { setTheme, theme } = useTheme();
  // The saved choice only exists in the browser, so nothing is marked until it has been read.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <div aria-label="Theme" className="btngroup" role="radiogroup">
      {THEMES.map(([id, label, Icon]) => (
        // biome-ignore lint/a11y/useSemanticElements: a segmented control, styled as joined buttons rather than native radios.
        <button
          aria-checked={ready && theme === id}
          key={id}
          onClick={() => setTheme(id)}
          role="radio"
          type="button"
        >
          <Icon aria-hidden="true" size={15} strokeWidth={1.5} />
          {label}
        </button>
      ))}
    </div>
  );
}
