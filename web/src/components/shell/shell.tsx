import type { ReactNode } from "react";
import { Frame } from "./frame/frame";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background text-foreground font-sans" data-shell="">
      <Frame>{children}</Frame>
    </div>
  );
}
