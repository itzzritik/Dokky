import type { CSSProperties } from "react";
import "./logo.css";

// The TUI wordmark, kept as its pixel rows so the site and the terminal draw the same letters.
const GLYPHS: Record<string, string[]> = {
  d: [
    "......##",
    "......##",
    ".#######",
    "########",
    "##....##",
    "##....##",
    "########",
    ".#######",
  ],
  o: [
    "",
    "",
    ".######.",
    "########",
    "##....##",
    "##....##",
    "########",
    ".######.",
  ],
  k: [
    "##.....",
    "##.....",
    "##...##",
    "##..##.",
    "#####..",
    "##.##..",
    "##..##.",
    "##...##",
  ],
  y: [
    "",
    "",
    "##....##",
    "##....##",
    "##....##",
    "##....##",
    "########",
    ".#######",
    "......##",
    ".######.",
  ],
};
const LETTER_GAP = 2;

// Every filled pixel, as a unit square. The y hangs two rows below the baseline, so the grid is ten rows tall.
export const MARK_CELLS = (() => {
  const cells: { x: number; y: number }[] = [];
  let left = 0;
  for (const letter of "dokky") {
    const rows = GLYPHS[letter];
    for (const [y, row] of rows.entries()) {
      for (const [x, pixel] of [...row].entries()) {
        if (pixel === "#") {
          cells.push({ x: left + x, y });
        }
      }
    }
    left += Math.max(...rows.map((row) => row.length)) + LETTER_GAP;
  }
  return cells;
})();
export const MARK_COLS = Math.max(...MARK_CELLS.map((cell) => cell.x)) + 1;
export const MARK_ROWS = Math.max(...MARK_CELLS.map((cell) => cell.y)) + 1;

const SHAPE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MARK_COLS} ${MARK_ROWS}" shape-rendering="crispEdges"><path d="${MARK_CELLS.map((cell) => `M${cell.x} ${cell.y}h1v1h-1z`).join("")}"/></svg>`;
const STYLE = {
  "--logo-mask": `url("data:image/svg+xml,${encodeURIComponent(SHAPE)}")`,
  aspectRatio: `${MARK_COLS} / ${MARK_ROWS}`,
} as CSSProperties;

// The wordmark, the same on the site and the dashboard: the terminal's letters, lit by a wave crossing from the left,
// then covered by a strip in the surrounding text colour, so the mark ends in that colour with a glow fading behind it.
// The letters are a mask, and the colour is a strip sliding behind them (see logo.css for why).
export function Logo() {
  return (
    <span aria-label="dokky" className="logo" role="img" style={STYLE}>
      <span className="logo-halo">
        <span className="logo-shape">
          <i />
        </span>
      </span>
      <span className="logo-glow">
        <span className="logo-shape">
          <i />
        </span>
      </span>
      <span className="logo-shape">
        <i />
        <i className="logo-ink" />
      </span>
    </span>
  );
}
