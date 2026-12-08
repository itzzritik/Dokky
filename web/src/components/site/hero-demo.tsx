"use client";

import { ArrowDown, ArrowUp, Check } from "lucide-react";
import { type CSSProperties, useMemo, useRef, useState } from "react";
import { Backdrop } from "./backdrop";
import { DRIVES } from "./data";
import { type Run, usePlayback } from "./motion";
import { Ico, Panel, Shell, type ShLine, shellWriter, Tui, Win } from "./tui";

const START: ShLine[] = [{ id: 0, cmd: true, text: "", live: true }];
// The real Overview lists every drive; four fit this window.
const SHOWN = DRIVES.filter((drive) => drive.mounted);
const SAMPLES = 36;
const REST = Array.from({ length: SAMPLES }, () => 0);
const STEPS = 14;
const HINTS = [
  { k: "↑↓", label: "move" },
  { k: "enter", label: "show" },
  { k: "a", label: "add drive" },
];

interface Move {
  done: number;
  drive: string;
  name: string;
  speed: string;
  up: boolean;
}

function note(move: Move) {
  if (move.done >= 1) {
    return `${move.up ? "Uploaded" : "Downloaded"} just now`;
  }
  return `${move.up ? "Uploading" : "Downloading"}, ${Math.round(move.done * 100)}%`;
}

export function HeroDemo() {
  const [take, setTake] = useState(0);
  const [lines, setLines] = useState(START);
  const [moves, setMoves] = useState<Move[]>([]);
  const [flow, setFlow] = useState(REST);
  const ids = useRef(1);
  const sh = useMemo(() => shellWriter(setLines, ids), []);

  // A file moves in the background while the next command is typed, as it does in the real app.
  const transfer = async (run: Run, file: Omit<Move, "done">, ms: number) => {
    setMoves((all) => [{ ...file, done: 0 }, ...all]);
    for (let step = 1; step <= STEPS; step++) {
      await run.sleep(ms);
      setMoves((all) =>
        all.map((move) =>
          move.name === file.name ? { ...move, done: step / STEPS } : move
        )
      );
      setFlow((all) => [...all.slice(1), 0.4 + Math.random() * 0.6]);
    }
    setFlow((all) => [...all.slice(2), 0.14, 0.04]);
  };

  const playing = usePlayback(
    async (run) => {
      sh.reset();
      setMoves([]);
      setFlow(REST);
      await run.sleep(1500);

      await sh.cmd(run, "ls ~/dokky");
      await run.sleep(240);
      sh.out("Google Drive    Team Dropbox");
      sh.out("Home NAS        Work OneDrive");
      await run.sleep(700);

      await sh.cmd(run, "cp ~/Movies/trip.mov ~/dokky/Work\\ OneDrive/");
      const upload = transfer(
        run,
        {
          name: "trip.mov",
          drive: "Work OneDrive",
          up: true,
          speed: "18 MiB/s",
        },
        330
      ).catch(() => undefined);
      await run.sleep(900);

      await sh.cmd(run, "ls -lh ~/dokky/Work\\ OneDrive/trip.mov");
      await run.sleep(240);
      sh.out("-rw-r--r--  1 you  staff  1.4G  8 Dec 08:14 trip.mov");
      sh.out("# saved already, uploading in the background", "dim");
      await run.sleep(900);

      await sh.cmd(run, "cp ~/dokky/Google\\ Drive/Taxes/2025.pdf ~/Desktop/");
      const download = transfer(
        run,
        {
          name: "2025.pdf",
          drive: "Google Drive",
          up: false,
          speed: "42 MiB/s",
        },
        90
      ).catch(() => undefined);
      await Promise.all([upload, download]);
      await run.sleep(300);
      sh.idle();
    },
    true,
    take
  );

  const moving = moves.filter((move) => move.done < 1);
  const speed = (up: boolean) =>
    moving.find((move) => move.up === up)?.speed ?? "0 B/s";
  const chip = moving.length
    ? {
        label: `↓ ${speed(false)}  ↑ ${speed(true)}`,
        tone: "busy" as const,
      }
    : undefined;

  return (
    <div
      className="desk"
      data-anim
      style={{ "--d": "500ms", "--t": "0.8s" } as CSSProperties}
    >
      <Backdrop mood="lagoon" seed={0.3} />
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
          One terminal, two panes. Your clouds are plain folders on the left.
          dokky moves the files on the right.
        </p>
      </div>
      <Win
        label="Demo: file commands on the left, the dokky terminal app on the right"
        title="dokky · macbook-pro · 132×34"
      >
        <div
          className="panes"
          style={{ "--panes-h": "34.5rem" } as CSSProperties}
        >
          <div className="pane" data-sh>
            <div className="pane-head">
              <span>Your terminal</span>
              <b>zsh</b>
            </div>
            <Shell lines={lines} />
          </div>
          <div aria-hidden="true" className="pane">
            <Tui chip={chip} hints={HINTS} tab="Overview">
              <div className="ov-flow">
                <Panel
                  pad
                  right={`↓ ${speed(false)}   ↑ ${speed(true)}`}
                  title="Transfers"
                >
                  <div className="ov-split">
                    <div className="t-graph">
                      {flow.map((value, i) => (
                        <i key={i} style={{ "--v": value } as CSSProperties} />
                      ))}
                    </div>
                    <div className="ov-files">
                      {moves.length === 0 && (
                        <div className="t-line f">Nothing is moving.</div>
                      )}
                      {moves.map((move) => (
                        <div
                          className="ov-file"
                          data-done={move.done >= 1 ? "" : undefined}
                          key={move.name}
                        >
                          <span>
                            <Ico
                              className={move.done >= 1 ? "g" : "a"}
                              icon={
                                move.done >= 1
                                  ? Check
                                  : move.up
                                    ? ArrowUp
                                    : ArrowDown
                              }
                            />{" "}
                            {move.name}
                          </span>
                          <span className="m">{note(move)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Panel>
              </div>
              <div className="t-line m">Your drives</div>
              <div className="ov-drives">
                {SHOWN.map((drive, i) => {
                  const waiting = moving.some(
                    (move) => move.up && move.drive === drive.name
                  );
                  return (
                    <div
                      className="ov-drive"
                      data-hit={
                        moving.some((move) => move.drive === drive.name)
                          ? ""
                          : undefined
                      }
                      data-sel={i === 0 ? "" : undefined}
                      key={drive.name}
                    >
                      <span className="b">{drive.name}</span>
                      <span className="m t-space">{drive.space}</span>
                      <span className="m">
                        {drive.service}
                        <span className="f"> · {drive.account}</span>
                      </span>
                      <span>
                        <span className="g">
                          <Ico icon={Check} /> Mounted
                        </span>
                        {waiting && (
                          <span className="a"> · 1 upload waiting</span>
                        )}
                      </span>
                      <span
                        className="t-meter"
                        style={{ "--p": drive.used ?? 0 } as CSSProperties}
                      />
                    </div>
                  );
                })}
              </div>
            </Tui>
          </div>
        </div>
      </Win>
    </div>
  );
}
