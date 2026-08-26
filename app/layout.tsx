import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://onepath-webmcp.loyal-peony-5543.chatgpt.site"),
  title: "ONEPATH — A clearer way forward",
  description:
    "ONEPATH turns what you need to get done into one clear, adaptable path that you and your agent can move through together.",
  openGraph: {
    title: "ONEPATH — One clear path forward",
    description: "You set the goal. Your agent helps shape the next step. You stay in control.",
    images: [{ url: "/og.png", width: 1731, height: 909, alt: "ONEPATH — One clear path forward" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ONEPATH — One clear path forward",
    description: "You set the goal. Your agent helps shape the next step. You stay in control.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
