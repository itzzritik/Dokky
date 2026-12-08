import type { ReactNode } from "react";
import { Copy } from "./copy";

function TermLine({ file, line }: { file?: boolean; line: string }) {
  if (file) {
    const note = line.indexOf("  #");
    if (note < 0) {
      return <span className="term-line c">{line}</span>;
    }
    return (
      <span className="term-line">
        <span className="c">{line.slice(0, note)}</span>
        <span className="p">{line.slice(note)}</span>
      </span>
    );
  }
  if (line.startsWith("$ ")) {
    return (
      <span className="term-line">
        <span className="p">$ </span>
        <span className="c">{line.slice(2)}</span>
      </span>
    );
  }
  return (
    <span className={`term-line ${line.startsWith("#") ? "p" : "o"}`}>
      {line}
    </span>
  );
}

// A terminal block: "$ " lines are commands, "# " lines are comments, the rest is output. Copy takes the commands only.
// With `file` it shows a file instead, and copy takes all of it.
export function Term({
  file,
  lines,
  title,
}: {
  file?: boolean;
  lines: string[];
  title: string;
}) {
  const copied = file
    ? lines
    : lines
        .filter((line) => line.startsWith("$ "))
        .map((line) => line.slice(2));
  return (
    <figure className="term">
      <figcaption className="term-bar">
        <span>{title}</span>
        <Copy text={copied.join("\n")} />
      </figcaption>
      <pre>
        {lines.map((line, i) => (
          <TermLine file={file} key={i} line={line} />
        ))}
      </pre>
    </figure>
  );
}

export function Callout({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  return (
    <aside className="callout">
      <span className="lp-label">{label}</span>
      {children}
    </aside>
  );
}
