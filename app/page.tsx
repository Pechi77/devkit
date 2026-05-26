import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toolsByCategory } from "@/lib/tools";

export default function Home() {
  const grouped = toolsByCategory();

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-12 sm:py-16">
      <section className="mb-14">
        <div className="font-mono text-xs text-primary mb-3">
          $ ls ~/devkit
        </div>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight">
          A small, sharp toolkit
          <span className="text-primary">.</span>
        </h1>
        <p className="mt-4 text-muted-foreground max-w-xl">
          Focused utilities for the things you do every day — formatting,
          inspecting, and reshaping the data that flows through your work.
          No accounts. No ads. Just tools.
        </p>
      </section>

      {grouped.map(({ category, tools }) => (
        <section key={category.key} className="mb-14">
          <div className="flex items-baseline justify-between mb-6">
            <div className="flex items-baseline gap-3">
              <h2 className="font-mono text-sm text-muted-foreground">
                #
              </h2>
              <h2 className="text-2xl font-semibold tracking-tight">
                {category.label}
              </h2>
              <span className="hidden sm:inline text-sm text-muted-foreground">
                — {category.blurb}
              </span>
            </div>
            <Badge variant="secondary" className="font-mono text-[10px]">
              {tools.length} tools
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tools.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="group relative rounded-lg border border-border bg-card/50 hover:bg-card hover:border-primary/40 transition-all p-5 overflow-hidden"
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
                <div className="relative">
                  <div className="flex items-start justify-between mb-3">
                    <span className="font-mono text-[11px] text-primary/80 bg-primary/10 px-2 py-0.5 rounded">
                      $ {tool.command}
                    </span>
                    <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                  <h3 className="font-semibold tracking-tight group-hover:text-primary transition-colors">
                    {tool.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {tool.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
