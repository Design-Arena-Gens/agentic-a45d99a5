import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Business Intelligence AI Agent",
  description:
    "Advanced agent that analyzes business communications for risk, intent, and recommended actions."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
