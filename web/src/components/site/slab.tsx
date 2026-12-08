import Link from "next/link";
import { Gate } from "./gate";
import { DocsLabel, SyncLink } from "./header";
import { Arrow, RailH } from "./kit";
import { Lines } from "./motion";

// The closing call to action every public page ends on.
export function Slab() {
  return (
    <section className="slab">
      <RailH />
      <div className="lp-frame">
        <div className="slab-tag">
          <span className="lp-label">{"// Next step"}</span>
        </div>
        <div className="slab-grid">
          <div className="slab-copy">
            <Lines lines={["One dock.", "Every drive.", "Every machine."]} />
            <div>
              <p className="slab-line">
                Mount your clouds once. Find them on every computer.
              </p>
              <div className="slab-cta">
                <Link className="btn" href="/docs">
                  <DocsLabel />
                  <Arrow />
                </Link>
                <SyncLink />
              </div>
            </div>
          </div>
          <Gate />
        </div>
      </div>
      <RailH edge="bottom" />
    </section>
  );
}
