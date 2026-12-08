"use client";

import { useServerInsertedHTML } from "next/navigation";
import {
  type CSSProperties,
  Fragment,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Marks [data-io] elements as shown once they scroll in; the stylesheet owns every transition.
export function MotionRoot() {
  // Marks the page as scripted before first paint, so reveal states never flash.
  // Sent with the server HTML only: a script tag rendered on the client never runs.
  const sent = useRef(false);
  useServerInsertedHTML(() => {
    if (sent.current) {
      return null;
    }
    sent.current = true;
    return (
      <script
        dangerouslySetInnerHTML={{
          __html: "document.documentElement.classList.add('lp-js')",
        }}
      />
    );
  });

  useLayoutEffect(() => {
    document.documentElement.classList.add("lp-js");
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }
          (entry.target as HTMLElement).dataset.shown = "";
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 }
    );
    for (const el of document.querySelectorAll(".lp [data-io]")) {
      io.observe(el);
    }
    return () => {
      io.disconnect();
      document.documentElement.classList.remove("lp-js");
    };
  }, []);

  return null;
}

interface LinesProps {
  as?: "h1" | "h2" | "h3";
  className?: string;
  delay?: number;
  // Forced line breaks on wide screens; a single entry wraps naturally.
  lines: string[];
}

// Each word sits in its own clip and rises with a delay set by the line it wrapped onto.
export function Lines({ as = "h2", className, delay = 0, lines }: LinesProps) {
  const Tag = as as "h2";
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const words = [...el.querySelectorAll<HTMLElement>(".w")];
    const measure = () => {
      let line = -1;
      let top = Number.NaN;
      for (const word of words) {
        if (word.offsetTop !== top) {
          top = word.offsetTop;
          line++;
        }
        word.style.setProperty("--l", String(line));
      }
    };
    measure();
    void document.fonts.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      className={className}
      data-io
      data-lines
      ref={ref}
      style={{ "--d": `${delay}ms` } as CSSProperties}
    >
      {lines.map((line) => (
        <span className={lines.length > 1 ? "line" : undefined} key={line}>
          {line.split(" ").map((word, i) => (
            <Fragment key={`${word}-${i}`}>
              <span className="w">
                <span>{word}</span>
              </span>{" "}
            </Fragment>
          ))}
        </span>
      ))}
    </Tag>
  );
}

export function useInView<T extends Element>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          return;
        }
        setSeen(true);
        io.disconnect();
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

export interface Run {
  sleep: (ms: number) => Promise<void>;
  type: (
    text: string,
    onText: (text: string) => void,
    ms?: number
  ) => Promise<void>;
}

class Cancelled extends Error {}

// Runs an async script once `active`, again whenever `take` changes, and cancels cleanly in between.
// With reduced motion every wait resolves at once, so the script lands on its final frame.
export function usePlayback(
  script: (run: Run) => Promise<void>,
  active: boolean,
  take: number
) {
  const [playing, setPlaying] = useState(false);
  const play = useEffectEvent(script);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `take` restarts the script.
  useEffect(() => {
    if (!active) {
      return;
    }
    let dead = false;
    const timers = new Set<number>();
    const still = reducedMotion();
    const sleep = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        if (dead) {
          return reject(new Cancelled());
        }
        if (still) {
          return resolve();
        }
        const id = window.setTimeout(() => {
          timers.delete(id);
          if (dead) {
            reject(new Cancelled());
          } else {
            resolve();
          }
        }, ms);
        timers.add(id);
      });
    const type: Run["type"] = async (text, onText, ms = 30) => {
      if (still) {
        return onText(text);
      }
      for (let i = 1; i <= text.length; i++) {
        onText(text.slice(0, i));
        await sleep(ms + Math.random() * ms);
      }
    };
    setPlaying(true);
    play({ sleep, type })
      .then(() => {
        if (!dead) {
          setPlaying(false);
        }
      })
      .catch((error) => {
        if (!(error instanceof Cancelled)) {
          throw error;
        }
      });
    return () => {
      dead = true;
      for (const id of timers) {
        clearTimeout(id);
      }
    };
  }, [active, take]);

  return playing;
}

// Counts from one whole number to another once it scrolls in.
export function Tick({ from, to }: { from: number; to: number }) {
  const [ref, seen] = useInView<HTMLSpanElement>(0.6);
  const [value, setValue] = useState(to);

  useEffect(() => {
    if (!seen || reducedMotion()) {
      return;
    }
    const step = from < to ? 1 : -1;
    let current = from;
    setValue(current);
    const id = window.setInterval(() => {
      current += step;
      setValue(current);
      if (current === to) {
        clearInterval(id);
      }
    }, 170);
    return () => clearInterval(id);
  }, [seen, from, to]);

  return (
    <span className="tick" ref={ref}>
      {value}
    </span>
  );
}
