import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ONEPATH — A clearer way forward",
  description:
    "ONEPATH turns what you need to get done into one clear, adaptable path that you and your agent can move through together.",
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
