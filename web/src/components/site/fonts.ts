import { Archivo, Host_Grotesk, Share_Tech_Mono } from "next/font/google";

const display = Archivo({
  axes: ["wdth"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-display",
});
const prose = Host_Grotesk({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-prose",
});
const label = Share_Tech_Mono({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-label",
  weight: "400",
});

export const fonts = `${display.variable} ${prose.variable} ${label.variable}`;
