"use client";

import { Check, Minus } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Backdrop } from "./backdrop";
import { DRIVES } from "./data";
import { useInView, usePlayback } from "./motion";
import { Ico, Panel, Tui, Win } from "./tui";

const START = Object.fromEntries(
  DRIVES.map((drive) => [drive.name, drive.mounted])
);
// The drive the tour mounts: the one that starts unmounted.
const TOUR = DRIVES.findIndex((drive) => !drive.mounted);
const MOUNT_MS = 1100;

export function DrivesDemo() {
  const [ref, seen] = useInView<HTMLDivElement>(0.4);
  const [auto, setAuto] = useState(true);
  const [index, setIndex] = useState(0);
  const [mounted, setMounted] = useState(START);
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");
  const rows = useRef<(HTMLButtonElement | null)[]>([]);
  const drive = DRIVES[index];
  const on = mounted[drive.name];

  // The guided tour: walk down to the drive that is not mounted, and mount it.
  usePlayback(
    async (run) => {
      await run.sleep(1600);
      for (let i = 1; i <= TOUR; i++) {
        setIndex(i);
        await run.sleep(i === TOUR ? 1300 : 520);
      }
      const { name } = DRIVES[TOUR];
      setBusy(name);
      await run.sleep(MOUNT_MS);
      setBusy("");
      setMounted((all) => ({ ...all, [name]: true }));
      setToast(`${name} mounted`);
    },
    seen && auto,
    0
  );

  useEffect(() => {
    if (!toast) {
      return;
    }
    const id = window.setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  // A mount the visitor asked for, or one the tour had started when they took over.
  useEffect(() => {
    if (auto || !busy) {
      return;
    }
    const next = !mounted[busy];
    const id = window.setTimeout(() => {
      setBusy("");
      setMounted((all) => ({ ...all, [busy]: next }));
      setToast(`${busy} ${next ? "mounted" : "unmounted"}`);
    }, MOUNT_MS);
    return () => clearTimeout(id);
  }, [auto, busy, mounted]);

  // Any real input ends the tour and hands the screen to the visitor.
  const select = (next: number) => {
    setAuto(false);
    setIndex(Math.max(0, Math.min(DRIVES.length - 1, next)));
  };
  const toggle = () => {
    setAuto(false);
    if (!busy) {
      setBusy(drive.name);
    }
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const move = { ArrowDown: 1, ArrowUp: -1, j: 1, k: -1 }[event.key];
    if (move) {
      event.preventDefault();
      const next = Math.max(0, Math.min(DRIVES.length - 1, index + move));
      select(next);
      rows.current[next]?.focus();
    } else if (event.key === " ") {
      event.preventDefault();
      toggle();
    }
  };

  const working = busy === drive.name;
  const count = DRIVES.filter((item) => mounted[item.name]).length;

  return (
    <div className="desk" data-io data-pad="wide" data-rise ref={ref}>
      <Backdrop mood="deep" seed={2.1} />
      <Win
        label="Interactive preview of the dokky Drives screen. Pick a drive to inspect it, press space to mount or unmount it."
        title="dokky · drives"
      >
        <Tui
          hints={[
            { k: "↑↓", label: "move" },
            {
              k: "space",
              label: on ? "unmount" : "mount",
              onPress: toggle,
            },
            { k: "a", label: "add" },
            { k: "/", label: "find" },
          ]}
          tab="Drives"
        >
          <div
            className="dr-grid"
            style={{ "--panes-h": "27rem" } as CSSProperties}
          >
            <Panel
              focus
              pad
              right={`${count} of ${DRIVES.length} mounted`}
              title="All drives"
            >
              <div className="dr-find">
                <span className="m">/</span>
                <span className="f">Find a drive</span>
              </div>
              <div className="t-rule" />
              {DRIVES.map((item, i) => (
                <button
                  aria-pressed={i === index}
                  className="t-row"
                  data-sel={i === index ? "" : undefined}
                  key={item.name}
                  onClick={() => select(i)}
                  onKeyDown={onKeyDown}
                  ref={(el) => {
                    rows.current[i] = el;
                  }}
                  type="button"
                >
                  <span>{item.name}</span>
                  <span className="m">{item.service}</span>
                </button>
              ))}
            </Panel>
            <Panel pad title={drive.name}>
              <div className="t-kv">
                <span>Status</span>
                {working ? (
                  <span className="a">
                    <span className="t-spin" /> {on ? "Unmounting" : "Mounting"}
                  </span>
                ) : on ? (
                  <span className="g">
                    <Ico icon={Check} /> Mounted
                  </span>
                ) : (
                  <span className="m">
                    <Ico className="f" icon={Minus} /> Not mounted
                  </span>
                )}
              </div>
              <div className="t-kv">
                <span>Service</span>
                <span>{drive.service}</span>
              </div>
              <div className="t-kv">
                <span>Account</span>
                <span>{drive.account}</span>
              </div>
              <div className="t-kv">
                <span>Folder</span>
                <span>{drive.folder}</span>
              </div>
              <div className="t-gap" />
              <div className="t-line m">Shows up at</div>
              <div className="t-code">{drive.path}</div>
              <div className="t-gap" />
              <div className="t-kv">
                <span>At login</span>
                <span>
                  {drive.login ? "Mounts automatically" : "Stays off"}
                </span>
              </div>
              <div className="t-kv">
                <span>Cache</span>
                <span>{drive.cache}</span>
              </div>
              <div className="t-kv">
                <span>Mounted on</span>
                <span>{on ? "This device" : "Nowhere"}</span>
              </div>
              <div className="t-gap" />
              <div className="t-kv">
                <span>Space</span>
                <span>{drive.space}</span>
              </div>
              <div
                className="t-meter"
                data-wide
                style={{ "--p": drive.used ?? 0 } as CSSProperties}
              />
            </Panel>
          </div>
          {toast && (
            <div className="t-toast" role="status">
              <Ico className="g" icon={Check} />
              {toast}
            </div>
          )}
        </Tui>
      </Win>
    </div>
  );
}
