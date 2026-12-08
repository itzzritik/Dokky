"use client";

import { Check, TriangleAlert } from "lucide-react";
import { type CSSProperties, useMemo, useRef, useState } from "react";
import { Backdrop } from "./backdrop";
import { useInView, usePlayback } from "./motion";
import {
  type Chip,
  Ico,
  Key,
  Panel,
  Shell,
  type ShLine,
  shellWriter,
  Tui,
  Win,
} from "./tui";

const START: ShLine[] = [{ id: 0, cmd: true, text: "", live: true }];
const SERVICE = "Background service";
// Names, statuses and details as the real Health screen words them.
const CHECKS = [
  ["Sync", "Synced 2 min ago"],
  [SERVICE, "Running"],
  ["Updates", "Up to date"],
  ["Cache", "212 GiB free"],
  ["Keychain", "Key saved"],
];
const DOCTOR = [
  "macos version: macOS 15.1",
  "daemon installed: the background service is set up",
  "daemon running: version 0.1.24",
  "daemon version: daemon and dokky are both 0.1.24",
  "keychain: the device key that opens your vault at startup is in the keychain",
  "dokky.ritik.me: reachable",
  "github.com: reachable",
  "disk space: 212 GiB free",
];

type State = "problem" | "fixing" | "fine";

const CHIP: Record<State, Chip | undefined> = {
  problem: { label: "1 problem", tone: "warn" },
  fixing: { label: "Fixing", tone: "busy" },
  fine: undefined,
};

export function HealthDemo() {
  const [ref, seen] = useInView<HTMLDivElement>(0.4);
  const [take, setTake] = useState(0);
  const [lines, setLines] = useState(START);
  const [state, setState] = useState<State>("problem");
  const ids = useRef(1);
  const sh = useMemo(() => shellWriter(setLines, ids), []);

  const playing = usePlayback(
    async (run) => {
      sh.reset();
      setState("problem");
      await run.sleep(2100);

      setState("fixing");
      await run.sleep(1300);
      setState("fine");
      await run.sleep(800);

      await sh.cmd(run, "dokky doctor");
      await run.sleep(320);
      for (const line of DOCTOR) {
        sh.out(
          <>
            <span data-tone="good">ok</span>
            {`    ${line}`}
          </>
        );
        await run.sleep(90);
      }
      await run.sleep(300);
      sh.idle();
    },
    seen,
    take
  );

  const fine = state === "fine";

  return (
    <div className="desk" data-io data-rise ref={ref}>
      <Backdrop mood="mist" seed={7.9} />
      <div className="modebar">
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
        <p className="hint">
          Health names what is wrong and what Fix all will do about it. One key
          repairs it.
        </p>
      </div>
      <Win
        label="Demo: the dokky Health screen repairs a problem, then dokky doctor confirms it from the terminal"
        title="dokky · health"
      >
        <div
          className="panes"
          data-even
          style={{ "--panes-h": "21.5rem" } as CSSProperties}
        >
          <div aria-hidden="true" className="pane">
            <Tui
              chip={CHIP[state]}
              hints={
                fine
                  ? [
                      { k: "enter", label: "details" },
                      { k: "c", label: "copy report" },
                    ]
                  : [
                      { k: "f", label: "fix all" },
                      { k: "enter", label: "details" },
                    ]
              }
              tab="Health"
            >
              <div className="hl-banner" data-tone={fine ? "good" : "warn"}>
                {state === "problem" && (
                  <>
                    <span>1 problem needs attention.</span>
                    <span className="t-hint">
                      <Key>f</Key>fix all
                    </span>
                  </>
                )}
                {state === "fixing" && (
                  <span>
                    <span className="t-spin" /> Fixing
                  </span>
                )}
                {fine && (
                  <>
                    <span>
                      <Ico className="g" icon={Check} /> Everything is working
                    </span>
                    <span className="m">Checked just now</span>
                  </>
                )}
              </div>
              <Panel
                focus
                pad
                right={`${CHECKS.length} checks`}
                title="This computer"
              >
                {CHECKS.map(([name, status]) => {
                  const broken = name === SERVICE && !fine;
                  return (
                    <div
                      className="t-row"
                      data-sel={name === SERVICE ? "" : undefined}
                      key={name}
                    >
                      <span>
                        <Ico
                          className={broken ? "y" : "g"}
                          icon={broken ? TriangleAlert : Check}
                        />{" "}
                        {name}
                      </span>
                      <span className={broken ? "y" : "m"}>
                        {broken ? "Off at login" : status}
                      </span>
                    </div>
                  );
                })}
                <div className="t-rule" />
                <div className="t-line m t-wrap">
                  {fine
                    ? "Keeps your drives open and uploads going, even with this window closed."
                    : "Fix all sets the background service to start at login."}
                </div>
              </Panel>
            </Tui>
          </div>
          <div className="pane" data-sh>
            <div className="pane-head">
              <span>Your terminal</span>
              <b data-tone={fine ? "good" : undefined}>
                {fine ? "all checks pass" : "1 problem"}
              </b>
            </div>
            <Shell lines={lines} />
          </div>
        </div>
      </Win>
    </div>
  );
}
