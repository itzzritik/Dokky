"use client";

import { ArrowUp, Check, TriangleAlert } from "lucide-react";
import { type CSSProperties, useMemo, useRef, useState } from "react";
import { Backdrop } from "./backdrop";
import { useInView, usePlayback } from "./motion";
import { Ico, Panel, Shell, type ShLine, shellWriter, Tui, Win } from "./tui";

const START: ShLine[] = [{ id: 0, cmd: true, text: "", live: true }];
const FILE = "final-cut.mp4";
const DRIVE = "Team Dropbox";
const EARLIER = [
  ["notes.md", "Google Drive", "Uploaded 2 min ago"],
  ["dune.mkv", "Home NAS", "Downloaded 1 hour ago"],
  ["invoice-041.pdf", "Work OneDrive", "Uploaded yesterday"],
];
// The upload stops here when the network goes, and picks up from here when it is back.
const DROP_AT = 38;
const RETRY_SECONDS = 5;

type Mode = "steady" | "drops";
type State = "idle" | "moving" | "retry" | "done";

const HINT: Record<Mode, string> = {
  steady:
    "A saved file is yours to keep working with at once. The upload runs behind it.",
  drops:
    "The network goes mid-upload. dokky keeps the file, waits, and carries on by itself.",
};

export function TransfersDemo() {
  const [ref, seen] = useInView<HTMLDivElement>(0.4);
  const [mode, setMode] = useState<Mode>("steady");
  const [take, setTake] = useState(0);
  const [lines, setLines] = useState(START);
  const [state, setState] = useState<State>("idle");
  const [percent, setPercent] = useState(0);
  const [retry, setRetry] = useState(RETRY_SECONDS);
  const ids = useRef(1);
  const sh = useMemo(() => shellWriter(setLines, ids), []);

  const playing = usePlayback(
    async (run) => {
      sh.reset();
      setState("idle");
      setPercent(0);
      setRetry(RETRY_SECONDS);
      await run.sleep(900);

      await sh.cmd(run, "cp ~/Renders/final-cut.mp4 ~/dokky/Team\\ Dropbox/");
      await run.sleep(260);
      sh.out("# back at the prompt: the file is saved on this computer", "dim");
      sh.idle();
      setState("moving");
      const climb = async (from: number, to: number) => {
        for (let value = from + 3; value <= to; value += 3) {
          setPercent(Math.min(to, value));
          await run.sleep(130);
        }
        setPercent(to);
      };

      if (mode === "drops") {
        await climb(0, DROP_AT);
        sh.out("# Wi-Fi drops", "warn");
        setState("retry");
        for (let left = RETRY_SECONDS; left >= 1; left--) {
          setRetry(left);
          await run.sleep(700);
        }
        sh.out("# Wi-Fi is back", "good");
        setState("moving");
        await climb(DROP_AT, 100);
      } else {
        await climb(0, 100);
      }
      setState("done");
      await run.sleep(500);

      await sh.cmd(run, "ls ~/dokky/Team\\ Dropbox/ | grep final");
      await run.sleep(240);
      sh.out(FILE);
      await run.sleep(300);
      sh.idle();
    },
    seen,
    take
  );

  const pick = (next: Mode) => {
    setMode(next);
    setTake((n) => n + 1);
  };

  const moving = state === "moving";
  const waiting = state === "retry";

  return (
    <div className="desk" data-io data-rise ref={ref}>
      <Backdrop mood="dawn" seed={4.7} />
      <div className="modebar">
        <div className="modes">
          <button
            aria-pressed={mode === "steady"}
            className="mode"
            onClick={() => pick("steady")}
            type="button"
          >
            Steady network
          </button>
          <button
            aria-pressed={mode === "drops"}
            className="mode"
            onClick={() => pick("drops")}
            type="button"
          >
            Wi-Fi drops
          </button>
        </div>
        <div className="modes">
          <button
            className="mode"
            data-playing={playing ? "" : undefined}
            data-replay
            disabled={playing}
            onClick={() => setTake((n) => n + 1)}
            type="button"
          >
            {playing ? "Playing" : "Replay"}
          </button>
        </div>
        <p className="hint">{HINT[mode]}</p>
      </div>
      <Win
        label="Demo: saving a file to a drive, with the upload shown in the dokky Transfers screen"
        title="cp · you@macbook-pro"
      >
        <div
          className="panes"
          data-even
          style={{ "--panes-h": "21.5rem" } as CSSProperties}
        >
          <div className="pane" data-sh>
            <div className="pane-head">
              <span>Your terminal</span>
              <b>zsh</b>
            </div>
            <Shell lines={lines} />
          </div>
          <div aria-hidden="true" className="pane">
            <Tui
              chip={
                moving
                  ? { label: "↓ 0 B/s  ↑ 18 MiB/s", tone: "busy" }
                  : undefined
              }
              hints={[
                { k: "↑↓", label: "move" },
                { k: "enter", label: waiting ? "try now" : "details" },
              ]}
              more={[]}
              tab="Transfers"
            >
              <Panel
                focus
                pad
                right={`${moving ? 1 : 0} moving, ${waiting ? 1 : 0} waiting`}
                title="Transfers"
              >
                <div className="t-line m">Now</div>
                {state === "idle" || state === "done" ? (
                  <div className="t-line f">Nothing is moving.</div>
                ) : (
                  <div
                    className="tr-row"
                    data-sel=""
                    data-tone={waiting ? "warn" : undefined}
                  >
                    <span>
                      <Ico
                        className={waiting ? "y" : "a"}
                        icon={waiting ? TriangleAlert : ArrowUp}
                      />{" "}
                      {FILE}
                    </span>
                    <span className="m">{DRIVE}</span>
                    <span
                      className="t-meter"
                      style={{ "--p": percent / 100 } as CSSProperties}
                    />
                    <span className={waiting ? "y" : "m"}>
                      {waiting ? `Trying again in ${retry}s` : `${percent}%`}
                    </span>
                  </div>
                )}
                <div className="t-gap" />
                <div className="t-line m">Earlier</div>
                {state === "done" && (
                  <div className="tr-row" data-new="">
                    <span>
                      <Ico className="g" icon={Check} /> {FILE}
                    </span>
                    <span className="m">{DRIVE}</span>
                    <span />
                    <span className="m">Uploaded just now</span>
                  </div>
                )}
                {EARLIER.map(([name, drive, when]) => (
                  <div className="tr-row" key={name}>
                    <span>
                      <Ico className="g" icon={Check} /> {name}
                    </span>
                    <span className="m">{drive}</span>
                    <span />
                    <span className="m">{when}</span>
                  </div>
                ))}
              </Panel>
            </Tui>
          </div>
        </div>
      </Win>
    </div>
  );
}
