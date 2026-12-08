"use client";

import { Asterisk, ChevronDown, Clock3, KeyRound, Laptop } from "lucide-react";
import {
  type CSSProperties,
  type ReactNode,
  useMemo,
  useRef,
  useState,
} from "react";
import { Backdrop } from "./backdrop";
import { useInView, usePlayback } from "./motion";
import {
  Ico,
  Shell,
  type ShLine,
  shellWriter,
  type Tone,
  Tui,
  Win,
} from "./tui";

type Mode = "sealed" | "plain";
type Wire = [ReactNode, Tone?];

const HINT: Record<Mode, string> = {
  sealed: "Sealed on your device. The server stores a login it has no key for.",
  plain:
    "What a sync server would hold without client-side encryption. dokky seals it before it leaves.",
};

// Field names match the real request (web/src/lib/schemas.ts, sealedServiceBody); the values are made up.
const SEALED: Wire[] = [
  ["PUT /api/v1/services/7f3a9d0e…   from macbook-pro", "accent"],
  ["{"],
  ['  "name": "Work OneDrive",'],
  ['  "type": "onedrive",'],
  ['  "keyId": "4be1c07a92d35f68",'],
  ['  "sealed": "AZu3Jq0mXv8Zc1TnE5yKa9LhQ2sWd7RpF4oBgI6eVtNxM0CjYzAlHk'],
  ['    UiOwPbSrDfGq9XcVbNmLkJhGfDsApOiUy…  [612 bytes]",', "dim"],
  ['  "sealedToken": "AXfGhJkLzXcVbNmQwErTy8uIoP0aSdFgHjKlZxCvBnM1q'],
  ['    W2e3R4t5Y6u7I8o9P0aSdFgHjKlZ…  [1,348 bytes]",', "dim"],
  ['  "tokenExpiry": "2026-12-08T09:14:22Z",'],
  ['  "baseVersion": 3'],
  ["}"],
  ["200 OK", "good"],
  [""],
  ["GET /api/v1/sync   from mac-mini", "accent"],
  ["200 OK   5 drives, each login still sealed", "good"],
  [""],
  ["# logins this server can read: 0", "dim"],
];

const PLAIN: Wire[] = [
  ["PUT /sync   from macbook-pro", "accent"],
  ["{"],
  ['  "name": "Work OneDrive",'],
  ['  "type": "onedrive",'],
  ['  "token": {'],
  [
    <>
      {'    "access_token": "'}
      <mark>EwBwA8l6BAAUs5WzR4mXv8Zc1TnE5yKa9LhQ…</mark>
      {'",'}
    </>,
  ],
  [
    <>
      {'    "refresh_token": "'}
      <mark>M.C532_BAY.0.U.-CgJ7dWfK7hZpC1uEoB5…</mark>
      {'"'}
    </>,
  ],
  ["  }"],
  ["}"],
  ["200 OK"],
  [""],
  ["# logins this server can read: 5", "bad"],
];

export function SyncDemo() {
  const [ref, seen] = useInView<HTMLDivElement>(0.4);
  const [mode, setMode] = useState<Mode>("sealed");
  const [take, setTake] = useState(0);
  const [lines, setLines] = useState<ShLine[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState("2 min ago");
  const ids = useRef(1);
  const sh = useMemo(() => shellWriter(setLines, ids), []);

  const playing = usePlayback(
    async (run) => {
      setLines(() => []);
      setSyncing(false);
      setSynced("2 min ago");
      await run.sleep(1000);
      setSyncing(true);
      await run.sleep(500);
      for (const [text, tone] of mode === "sealed" ? SEALED : PLAIN) {
        sh.out(text, tone);
        await run.sleep(text === "" ? 420 : 95);
        if (typeof text === "string" && text.startsWith("200 OK")) {
          setSyncing(false);
          setSynced("just now");
        }
      }
    },
    seen,
    take
  );

  const pick = (next: Mode) => {
    setMode(next);
    setTake((n) => n + 1);
  };

  return (
    <div className="desk" data-io data-rise ref={ref}>
      <Backdrop mood="storm" seed={11.3} />
      <div className="modebar">
        <div className="modes">
          <button
            aria-pressed={mode === "sealed"}
            className="mode"
            onClick={() => pick("sealed")}
            type="button"
          >
            Encrypted
          </button>
          <button
            aria-pressed={mode === "plain"}
            className="mode"
            onClick={() => pick("plain")}
            type="button"
          >
            Not encrypted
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
        label="Demo: what your device sees during a sync, next to what the server receives"
        title="dokky · settings   |   dokky server logs"
      >
        <div
          className="panes"
          data-even
          style={{ "--panes-h": "27rem" } as CSSProperties}
        >
          <div aria-hidden="true" className="pane">
            <div className="pane-head">
              <span>This device · decrypted</span>
            </div>
            <Tui
              chip={syncing ? { label: "Syncing", tone: "busy" } : undefined}
              hints={[
                { k: "↑↓", label: "move" },
                { k: "enter", label: "change" },
              ]}
              tab="Settings"
            >
              <div className="sg">
                <div className="acct">
                  <span className="acct-tile">Y</span>
                  <span className="b">You</span>
                  <span className="m">you@acme.dev</span>
                  <span className={syncing ? "a" : "m"}>
                    {syncing ? (
                      <>
                        <span className="t-spin" /> Sending changes
                      </>
                    ) : (
                      `Synced ${synced}`
                    )}
                  </span>
                </div>
                <div className="sg-gap" />
                <div className="sg-section">Security</div>
                <div className="t-row" data-sel="">
                  <span>
                    <Ico className="a" icon={Clock3} /> Ask for master password
                    every
                  </span>
                  <span>
                    7 days <Ico icon={ChevronDown} />
                  </span>
                </div>
                <div className="t-row">
                  <span>
                    <Ico className="m" icon={Asterisk} /> Change master password
                  </span>
                  <span>›</span>
                </div>
                <div className="t-row">
                  <span>
                    <Ico className="m" icon={KeyRound} /> New recovery key
                  </span>
                  <span>›</span>
                </div>
                <div className="sg-gap" />
                <div className="sg-section">Account</div>
                <div className="t-row">
                  <span>
                    <Ico className="m" icon={Laptop} /> Your devices
                  </span>
                  <span>3 ›</span>
                </div>
              </div>
            </Tui>
          </div>
          <div className="pane" data-sh>
            <div className="pane-head">
              <span>
                Server · {mode === "sealed" ? "encrypted" : "plaintext"}
              </span>
              <b data-tone={mode === "sealed" ? "good" : "bad"}>
                {mode === "sealed" ? "ciphertext only" : "hypothetical"}
              </b>
            </div>
            <Shell lines={lines} />
          </div>
        </div>
      </Win>
    </div>
  );
}
