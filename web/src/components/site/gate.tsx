"use client";

import { useEffect, useRef, useState } from "react";
import { Contour } from "./contour";
import { Wordmark } from "./kit";
import { reducedMotion } from "./motion";
import { Key, Panel } from "./tui";

const PASSWORD_LENGTH = 12;

// The lock screen from the terminal app, over its contour map: every keystroke nudges the map, unlocking sends a swell through it.
export function Gate() {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [typed, setTyped] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!(el && canvas.current)) {
      return;
    }
    let map: Contour | null = null;
    let timer = 0;
    const still = reducedMotion();

    // One unlock, on a loop: type the password, swell, settle, start over.
    const step = (count: number) => {
      if (count <= PASSWORD_LENGTH) {
        setTyped(count);
        map?.pulse(0.12);
        timer = window.setTimeout(step, 110 + Math.random() * 130, count + 1);
        return;
      }
      setBusy(true);
      map?.pulse(1);
      timer = window.setTimeout(() => {
        setBusy(false);
        setTyped(0);
        timer = window.setTimeout(step, 2600, 1);
      }, 2200);
    };

    const io = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      map?.destroy();
      map = null;
      if (!entry.isIntersecting) {
        return;
      }
      map = new Contour(canvas.current as HTMLCanvasElement, el);
      map.start();
      if (!still) {
        timer = window.setTimeout(step, 1400, 1);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
      map?.destroy();
    };
  }, []);

  return (
    <div aria-hidden="true" className="lp-gate" ref={host}>
      <canvas className="lp-map" ref={canvas} />
      <Wordmark className="lp-gate-mark" />
      <div className="win">
        <Panel focus pad title="Unlock dokky">
          <div className="t-line m">Master password</div>
          <div className="t-field">
            {"•".repeat(typed)}
            {!busy && <span className="cur" />}
          </div>
          <div className="t-gap" />
          <div className="lp-gate-foot">
            {busy ? (
              <span>
                <span className="t-spin" /> Unlocking
              </span>
            ) : (
              <>
                <span className="t-hint">
                  <Key>tab</Key>Touch ID
                </span>
                <span className="t-btn" data-kind="primary">
                  Unlock
                </span>
              </>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
