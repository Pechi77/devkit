import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Tool } from "@/lib/tools";

type Props = {
  tool: Tool;
  children: React.ReactNode;
};

export function ToolShell({ tool, children }: Props) {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10">
      <nav className="font-mono text-xs text-muted-foreground flex items-center gap-1.5 mb-6">
        <Link href="/" className="hover:text-foreground transition-colors">
          ~/devkit
        </Link>
        <ChevronRight className="size-3" />
        <span className="text-muted-foreground/70">
          {tool.category.label.toLowerCase()}
        </span>
        <ChevronRight className="size-3" />
        <span className="text-foreground">{tool.slug}</span>
      </nav>

      <header className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{tool.name}</h1>
          <p className="mt-1.5 text-muted-foreground">{tool.description}</p>
        </div>
        <span className="font-mono text-xs text-primary/80 bg-primary/10 px-2.5 py-1 rounded self-start sm:self-end">
          $ {tool.command}
        </span>
      </header>

      {children}
    </div>
  );
}
