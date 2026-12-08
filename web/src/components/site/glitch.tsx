"use client";

import { useEffect } from "react";

const CHARS = "#$&02468TXYZ";
const SCRAMBLED = /[\p{L}\p{N}]/u;
const TARGETS = ".btn, .auth-btn";
const DURATION = 200;

function textNodes(el: Element) {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeValue?.trim() && !node.parentElement?.closest("svg")) {
      nodes.push(node as Text);
    }
  }
  return nodes;
}

// Draws a fixed-width copy of each label over the button and settles it left to right, so the real text never reflows.
function scramble(el: Element, done: () => void) {
  const nodes = textNodes(el);
  if (!nodes.length) {
    return done();
  }
  const box = el.getBoundingClientRect();
  const cells: { el: HTMLElement; final: string }[] = [];
  const overlays: HTMLElement[] = [];

  for (const node of nodes) {
    const range = document.createRange();
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect();
    const style = getComputedStyle(node.parentElement ?? el);
    const overlay = document.createElement("span");
    overlay.className = "glitch-overlay";
    overlay.setAttribute("aria-hidden", "true");
    Object.assign(overlay.style, {
      left: `${rect.left - box.left - el.clientLeft}px`,
      top: `${rect.top - box.top - el.clientTop}px`,
      height: `${rect.height}px`,
      fontFamily: style.fontFamily,
      fontSize: style.fontSize,
      fontWeight: style.fontWeight,
      lineHeight: style.lineHeight,
      letterSpacing: style.letterSpacing,
      textTransform: style.textTransform,
      color: style.color,
    });
    for (const char of node.data) {
      const cell = document.createElement("span");
      cell.textContent = char;
      overlay.append(cell);
      if (SCRAMBLED.test(char)) {
        cells.push({ el: cell, final: char });
      }
    }
    el.append(overlay);
    overlays.push(overlay);
    for (const cell of overlay.children) {
      (cell as HTMLElement).style.width =
        `${cell.getBoundingClientRect().width}px`;
    }
  }

  el.classList.add("glitching");
  const start = performance.now();
  const frame = (now: number) => {
    const progress = Math.min(1, (now - start) / DURATION);
    const settled = Math.floor(progress * cells.length);
    cells.forEach((cell, i) => {
      cell.el.textContent =
        i < settled
          ? cell.final
          : CHARS[Math.floor(Math.random() * CHARS.length)];
    });
    if (progress < 1) {
      requestAnimationFrame(frame);
      return;
    }
    for (const overlay of overlays) {
      overlay.remove();
    }
    el.classList.remove("glitching");
    done();
  };
  frame(start);
}

// Every button's label scrambles into place when the pointer or keyboard focus lands on it.
export function Glitch() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const running = new WeakSet<Element>();
    const run = (target: EventTarget | null, from: EventTarget | null) => {
      if (!(target instanceof Element)) {
        return;
      }
      const el = target.closest(TARGETS);
      if (
        !el ||
        running.has(el) ||
        (from instanceof Node && el.contains(from))
      ) {
        return;
      }
      running.add(el);
      scramble(el, () => running.delete(el));
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "touch") {
        run(event.target, event.relatedTarget);
      }
    };
    const onFocus = (event: FocusEvent) => {
      if (
        event.target instanceof Element &&
        event.target.matches(":focus-visible")
      ) {
        run(event.target, event.relatedTarget);
      }
    };
    document.addEventListener("pointerover", onPointer);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("pointerover", onPointer);
      document.removeEventListener("focusin", onFocus);
    };
  }, []);

  return null;
}
