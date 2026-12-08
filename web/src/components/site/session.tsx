"use client";

import { createContext, type ReactNode, useContext } from "react";

const SignedIn = createContext(false);

// The session cookie is not readable in the browser, so the server says whether there is one.
export function Session({
  children,
  signedIn,
}: {
  children: ReactNode;
  signedIn: boolean;
}) {
  return <SignedIn value={signedIn}>{children}</SignedIn>;
}

export const useSignedIn = () => useContext(SignedIn);
