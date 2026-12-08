import { Check, type LucideIcon, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import type { Run } from "./motion";

// HTML stand-ins for the real terminal UI (cli/internal/tui): same tabs, panels, key hints and palette.

export const TABS = [
  "Overview",
  "Drives",
  "Transfers",
  "Activity",
  "Health",
  "Settings",
] as const;
export type Tab = (typeof TABS)[number];
export type Tone = "good" | "bad" | "warn" | "dim" | "accent";

export function Ico({
  icon: Icon,
  className = "",
}: {
  className?: string;
  icon: LucideIcon;
}) {
  return (
    <Icon
      aria-hidden="true"
      className={`t-ico ${className}`}
      strokeWidth={1.75}
    />
  );
}

export function Dot({ tone }: { tone?: "warn" | "busy" | "off" }) {
  return <span className="t-dot" data-tone={tone} />;
}

export function Key({ children }: { children: ReactNode }) {
  return <span className="t-key">{children}</span>;
}

export function Win({
  children,
  label,
  title,
}: {
  children: ReactNode;
  label: string;
  title: string;
}) {
  return (
    <section aria-label={label} className="win">
      <div aria-hidden="true" className="win-bar">
        <i />
        <i />
        <i />
        <span className="win-title">{title}</span>
      </div>
      {children}
    </section>
  );
}

interface PanelProps {
  children?: ReactNode;
  focus?: boolean;
  icon?: LucideIcon;
  pad?: boolean;
  right?: ReactNode;
  title: string;
}

export function Panel({
  children,
  focus,
  icon,
  pad,
  right,
  title,
}: PanelProps) {
  return (
    <div
      className="t-panel"
      data-focus={focus ? "" : undefined}
      data-pad={pad ? "" : undefined}
    >
      <span className="t-panel-title">
        {icon && <Ico className="m" icon={icon} />}
        {title}
      </span>
      {right != null && <span className="t-panel-right">{right}</span>}
      {children}
    </div>
  );
}

export interface Hint {
  k: string;
  label: string;
  onPress?: () => void;
}

export interface Chip {
  label: string;
  tone: "good" | "busy" | "warn";
}

interface TuiProps {
  children: ReactNode;
  chip?: Chip;
  hints: Hint[];
  more?: Hint[];
  tab: Tab;
}

const MORE: Hint[] = [
  { k: "m", label: "More" },
  { k: "q", label: "Quit" },
];

function ChipMark({ tone }: { tone: Chip["tone"] }) {
  if (tone === "busy") {
    return <span className="t-spin" />;
  }
  return tone === "warn" ? (
    <Ico className="y" icon={TriangleAlert} />
  ) : (
    <Ico className="g" icon={Check} />
  );
}

function HintItem({ hint }: { hint: Hint }) {
  const content = (
    <>
      <Key>{hint.k}</Key>
      {hint.label}
    </>
  );
  if (!hint.onPress) {
    return <span className="t-hint">{content}</span>;
  }
  return (
    <button className="t-hint" onClick={hint.onPress} type="button">
      {content}
    </button>
  );
}

export function Tui({
  children,
  chip = { label: "Healthy", tone: "good" },
  hints,
  more = MORE,
  tab,
}: TuiProps) {
  const at = TABS.indexOf(tab);
  return (
    <div className="tui">
      <div className="t-head">
        <span className="t-brand">dokky</span>
        <span className="t-tabs">
          <span className={at > 0 ? "t-step" : "t-step f"}>‹</span>
          {TABS.map((name) => (
            <span
              className="t-tab"
              data-on={name === tab ? "" : undefined}
              key={name}
            >
              {name}
            </span>
          ))}
          <span className={at < TABS.length - 1 ? "t-step" : "t-step f"}>
            ›
          </span>
          <span className="t-step f">
            {at + 1}/{TABS.length}
          </span>
        </span>
        <span className="t-chip" data-tone={chip.tone}>
          <ChipMark tone={chip.tone} />
          <span>{chip.label}</span>
        </span>
      </div>
      <div className="t-body">{children}</div>
      <div className="t-foot">
        <span className="t-hints">
          {hints.map((hint) => (
            <HintItem hint={hint} key={hint.k} />
          ))}
        </span>
        <span className="t-hints">
          {more.map((hint) => (
            <HintItem hint={hint} key={hint.k} />
          ))}
        </span>
      </div>
    </div>
  );
}

export interface ShLine {
  cmd?: boolean;
  id: number;
  live?: boolean;
  prompt?: string;
  text: ReactNode;
  tone?: Tone;
}

export function Shell({ lines }: { lines: ShLine[] }) {
  return (
    <div aria-hidden="true" className="sh">
      {lines.map((line) => (
        <div data-tone={line.tone} key={line.id}>
          {line.cmd && <span className="p">{line.prompt ?? "~ $"} </span>}
          {line.cmd ? <span className="c">{line.text}</span> : line.text}
          {line.live && <span className="cur" />}
        </div>
      ))}
    </div>
  );
}

type SetLines = (update: (lines: ShLine[]) => ShLine[]) => void;

// Drives a Shell from a playback script: typed commands, printed output, and a waiting prompt.
export function shellWriter(setLines: SetLines, ids: { current: number }) {
  const waiting = (line: ShLine) => line.live && line.text === "";
  return {
    reset: () => {
      const id = ids.current++;
      setLines(() => [{ id, cmd: true, text: "", live: true }]);
    },
    idle: (prompt?: string) => {
      const id = ids.current++;
      setLines((all) => [
        ...all,
        { id, cmd: true, text: "", live: true, prompt },
      ]);
    },
    out: (text: ReactNode, tone?: Tone) => {
      const id = ids.current++;
      setLines((all) => [
        ...all.filter((line) => !waiting(line)),
        { id, text, tone },
      ]);
    },
    cmd: async (run: Run, text: string, prompt?: string) => {
      const id = ids.current++;
      const patch = (next: Partial<ShLine>) =>
        setLines((all) =>
          all.map((line) => (line.id === id ? { ...line, ...next } : line))
        );
      setLines((all) => [
        ...all.filter((line) => !waiting(line)),
        { id, cmd: true, text: "", live: true, prompt },
      ]);
      await run.sleep(380);
      await run.type(text, (typed) => patch({ text: typed }));
      await run.sleep(260);
      patch({ live: false });
    },
  };
}
