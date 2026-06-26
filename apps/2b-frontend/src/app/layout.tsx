import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Startup Setup Commerce Operator Console",
  description: "Internal sandbox console for inspecting scenes, bundles, products, and mock orders.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body
        style={{
          background: "#f8fafc",
          color: "#111827",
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
