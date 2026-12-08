"use client";

import { useEffect, useState } from "react";
import { INSTALL } from "./data";

export function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) {
      return;
    }
    const id = window.setTimeout(() => setDone(false), 1800);
    return () => clearTimeout(id);
  }, [done]);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setDone(true);
  };

  return (
    <button
      aria-live="polite"
      data-done={done ? "" : undefined}
      onClick={copy}
      type="button"
    >
      {done ? "Copied" : "Copy"}
    </button>
  );
}

export function Install() {
  return (
    <div className="install">
      <code>
        <i>$</i>
        {INSTALL}
      </code>
      <Copy text={INSTALL} />
    </div>
  );
}
