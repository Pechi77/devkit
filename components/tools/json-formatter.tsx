"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { tryParseJson, byteLength, formatBytes } from "@/lib/json-utils";
import { CopyButton } from "./copy-button";
import { EditorPanel } from "./editor-panel";

const SAMPLE = `{"name":"devkit","version":"0.1.0","tags":["fast","focused"],"settings":{"darkMode":true,"indent":2}}`;

export function JsonFormatter() {
  const [input, setInput] = useState("");
  const [indent, setIndent] = useState<2 | 4 | "\t">(2);

  const result = useMemo(() => {
    if (!input.trim()) return { output: "", error: null as string | null };
    const parsed = tryParseJson(input);
    if (!parsed.ok) return { output: "", error: parsed.message };
    const output = JSON.stringify(parsed.value, null, indent);
    return { output, error: null };
  }, [input, indent]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-1 rounded-md border border-border bg-card/40 p-1">
          {([2, 4, "\t"] as const).map((v) => (
            <button
              key={String(v)}
              onClick={() => setIndent(v)}
              className={`font-mono text-xs px-2.5 py-1 rounded transition-colors ${
                indent === v
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {v === "\t" ? "tab" : `${v} sp`}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="font-mono text-xs"
            onClick={() => setInput(SAMPLE)}
          >
            Load sample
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <EditorPanel
          label="input.json"
          value={input}
          onChange={setInput}
          placeholder='Paste JSON here, e.g. {"hello": "world"}'
          tone={result.error ? "error" : input.trim() ? "success" : "default"}
          hint={
            input ? (
              <span className="text-muted-foreground">
                {byteLength(input).toLocaleString()} bytes
              </span>
            ) : null
          }
        />
        <EditorPanel
          label="formatted.json"
          value={result.error ? "" : result.output}
          readOnly
          tone={result.error ? "error" : result.output ? "success" : "default"}
          placeholder="Formatted output appears here"
          actions={<CopyButton value={result.output} />}
          hint={
            result.error ? (
              <span className="text-destructive">! {result.error}</span>
            ) : result.output ? (
              <span className="text-muted-foreground">
                {formatBytes(byteLength(result.output))} · ready
              </span>
            ) : null
          }
        />
      </div>
    </>
  );
}
