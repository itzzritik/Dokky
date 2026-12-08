import type { ReactNode } from "react";
import { auth } from "@/auth";
import { Frame } from "./frame";

// A public page: the shared frame, told whether the visitor is signed in.
export async function Site({
  bare,
  children,
}: {
  bare?: boolean;
  children: ReactNode;
}) {
  const signedIn = Boolean((await auth())?.user);
  return (
    <Frame bare={bare} signedIn={signedIn}>
      {children}
    </Frame>
  );
}
