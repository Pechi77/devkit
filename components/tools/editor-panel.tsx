"use client";

import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type EditorPanelProps = {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  tone?: "default" | "success" | "error";
  actions?: React.ReactNode;
  hint?: React.ReactNode;
  rows?: number;
};

export function EditorPanel({
  label,
  value,
  onChange,
  placeholder,
  readOnly,
  tone = "default",
  actions,
  hint,
  rows = 18,
}: EditorPanelProps) {
  const toneRing =
    tone === "error"
      ? "border-destructive/50 focus-within:ring-destructive/40"
      : tone === "success"
        ? "border-primary/40 focus-within:ring-primary/40"
        : "border-border focus-within:ring-primary/40";

  return (
    <div
      className={cn(
        "rounded-lg border bg-card/50 transition-shadow focus-within:ring-2 ring-offset-0",
        toneRing,
      )}
    >
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/60">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          <span className="inline-flex gap-1">
            <span className="size-2 rounded-full bg-destructive/60" />
            <span className="size-2 rounded-full bg-amber-400/60" />
            <span className="size-2 rounded-full bg-primary/70" />
          </span>
          <span>{label}</span>
        </div>
        <div className="flex items-center gap-2">{actions}</div>
      </div>
      <Textarea
        spellCheck={false}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        rows={rows}
        className="font-mono text-sm leading-relaxed border-0 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent resize-none min-h-[420px]"
      />
      {hint ? (
        <div className="px-3 py-2 border-t border-border/60 font-mono text-xs">
          {hint}
        </div>
      ) : null}
    </div>
  );
}
