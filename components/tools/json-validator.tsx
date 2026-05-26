"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tryParseJson, countLines, byteLength } from "@/lib/json-utils";
import { EditorPanel } from "./editor-panel";

const INVALID_SAMPLE = `{
  "name": "devkit",
  "tags": ["a", "b",],
  "version": 1
}`;

export function JsonValidator() {
  const [input, setInput] = useState("");

  const status = useMemo(() => {
    if (!input.trim()) return { state: "idle" as const };
    const parsed = tryParseJson(input);
    if (parsed.ok) {
      return { state: "valid" as const, value: parsed.value };
    }
    return {
      state: "invalid" as const,
      message: parsed.message,
      line: parsed.line,
      column: parsed.column,
    };
  }, [input]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="font-mono text-xs text-muted-foreground">
          Validates against RFC 8259 (strict JSON).
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="font-mono text-xs"
            onClick={() => setInput(INVALID_SAMPLE)}
          >
            Try a broken sample
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="font-mono text-xs"
            onClick={() => setInput("")}
          >
            Clear
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
        <EditorPanel
          label="input.json"
          value={input}
          onChange={setInput}
          placeholder="Paste JSON to validate"
          tone={
            status.state === "invalid"
              ? "error"
              : status.state === "valid"
                ? "success"
                : "default"
          }
          hint={
            input ? (
              <span className="text-muted-foreground">
                {countLines(input)} lines · {byteLength(input).toLocaleString()} bytes
              </span>
            ) : null
          }
        />

        <aside className="rounded-lg border border-border bg-card/50 p-5 h-fit sticky top-20">
          {status.state === "idle" ? (
            <div className="text-sm text-muted-foreground font-mono">
              <span className="text-primary">→</span> Awaiting input…
            </div>
          ) : status.state === "valid" ? (
            <div>
              <div className="flex items-center gap-2 text-primary mb-2">
                <CheckCircle2 className="size-5" />
                <span className="font-semibold">Valid JSON</span>
              </div>
              <p className="text-sm text-muted-foreground">
                The input parses cleanly. Below is a quick summary:
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-2 font-mono text-xs">
                <dt className="text-muted-foreground">type</dt>
                <dd>{describeType(status.value)}</dd>
                <dt className="text-muted-foreground">keys</dt>
                <dd>{countKeys(status.value)}</dd>
                <dt className="text-muted-foreground">depth</dt>
                <dd>{depth(status.value)}</dd>
              </dl>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2 text-destructive mb-2">
                <XCircle className="size-5" />
                <span className="font-semibold">Invalid JSON</span>
              </div>
              <p className="text-sm text-muted-foreground break-words">
                {status.message}
              </p>
              {status.line ? (
                <div className="mt-4 font-mono text-xs flex gap-3">
                  <span className="text-muted-foreground">line</span>
                  <span className="text-destructive">{status.line}</span>
                  {status.column ? (
                    <>
                      <span className="text-muted-foreground">col</span>
                      <span className="text-destructive">{status.column}</span>
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

function describeType(v: unknown): string {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";
  return typeof v;
}

function countKeys(v: unknown): number {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    return Object.keys(v as object).length;
  }
  if (Array.isArray(v)) return v.length;
  return 0;
}

function depth(v: unknown): number {
  if (v === null || typeof v !== "object") return 0;
  if (Array.isArray(v)) {
    return 1 + v.reduce((m, item) => Math.max(m, depth(item)), 0);
  }
  return (
    1 +
    Object.values(v as object).reduce(
      (m: number, item) => Math.max(m, depth(item)),
      0,
    )
  );
}
