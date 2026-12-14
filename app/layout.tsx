import Link from "next/link";
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "TokenTrim: see how much of your LLM bill you can cut",
  description: "Describe your LLM workload and get a sourced, line-by-line estimate of savings from cheaper models, caching, batching and routing.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="wrap">
          <header className="top"><Link className="brand" href="/">TokenTrim</Link><span className="small">A free tool from Meterline (fictional)</span></header>
          <main>{children}</main>
          <footer className="small" style={{ marginTop: 40 }}>
            Estimates use public list prices (see PRICING_SOURCES.md in the repo). We store your workload to create the shareable link; email is stored only if you submit it, and never shown publicly.
          </footer>
        </div>
      </body>
    </html>
  );
}
