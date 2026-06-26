import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Startup Setup Commerce",
  description: "Scene-led purchase intent sandbox for work and study setups.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body
        style={{
          background: "#fafafa",
          color: "#18181b",
          fontFamily:
            "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          margin: 0,
        }}
      >
        {children}
      </body>
    </html>
  );
}
