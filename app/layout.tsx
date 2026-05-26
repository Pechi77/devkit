import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "devkit — developer tools",
  description:
    "A focused collection of fast, no-nonsense tools for developers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b border-border/60 backdrop-blur-sm bg-background/60 sticky top-0 z-40">
          <div className="mx-auto w-full max-w-6xl px-6 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="font-mono text-primary text-lg leading-none">
                {"{ }"}
              </span>
              <span className="font-mono text-sm tracking-tight">
                <span className="text-muted-foreground">~/</span>
                <span className="text-foreground group-hover:text-primary transition-colors">
                  devkit
                </span>
              </span>
            </Link>
            <div className="font-mono text-xs text-muted-foreground hidden sm:flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-primary animate-pulse" />
                online
              </span>
              <span className="opacity-50">v0.1.0</span>
            </div>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border/60 mt-12">
          <div className="mx-auto w-full max-w-6xl px-6 py-6 font-mono text-xs text-muted-foreground flex items-center justify-between">
            <span>built for developers, by developers</span>
            <span>$ devkit --help</span>
          </div>
        </footer>
        <Toaster />
      </body>
    </html>
  );
}
