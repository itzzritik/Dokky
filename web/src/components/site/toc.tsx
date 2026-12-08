"use client";

import { useEffect, useState } from "react";

export function Toc({ items }: { items: [string, string][] }) {
  const [current, setCurrent] = useState(items[0][0]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setCurrent(entry.target.id);
          }
        }
      },
      // A band near the top of the viewport: the section crossing it is the one being read.
      { rootMargin: "-18% 0px -72% 0px" }
    );
    for (const [id] of items) {
      const el = document.getElementById(id);
      if (el) {
        io.observe(el);
      }
    }
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="On this page" className="toc">
      <span className="lp-label">On this page</span>
      <ol>
        {items.map(([id, label]) => (
          <li key={id}>
            <a
              aria-current={current === id ? "true" : undefined}
              href={`#${id}`}
            >
              {label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
