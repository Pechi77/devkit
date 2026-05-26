"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  buildSkeleton,
  byteLength,
  formatBytes,
  tryParseJson,
  type JsonValue,
} from "@/lib/json-utils";
import { CopyButton } from "./copy-button";
import { EditorPanel } from "./editor-panel";

const SAMPLE = `{
  "id": 42,
  "name": "Ada Lovelace",
  "active": true,
  "ratio": 0.75,
  "tags": ["math", "computing"],
  "address": {
    "city": "London",
    "zip": "NW1"
  },
  "history": [
    { "year": 1843, "title": "Notes on the Analytical Engine" }
  ]
}`;

export function JsonSkeleton() {
  const [input, setInput] = useState("");
  const [indent, setIndent] = useState<2 | 4>(2);

  const result = useMemo(() => {
    if (!input.trim()) return { output: "", error: null as string | null };
    const parsed = tryParseJson<JsonValue>(input);
    if (!parsed.ok) return { output: "", error: parsed.message };
    const skeleton = buildSkeleton(parsed.value);
    return { output: JSON.stringify(skeleton, null, indent), error: null };
  }, [input, indent]);

  return (
    <>
      <div className="rounded-lg border border-border/60 bg-card/30 p-4 mb-4 font-mono text-xs text-muted-foreground">
        <div className="text-primary mb-1">// placeholder rules</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-1">
          <span>
            <span className="text-foreground">string</span>{" "}
            <span className="text-primary">→</span>{" "}
            <span className="text-foreground">&quot;&quot;</span>
          </span>
          <span>
            <span className="text-foreground">integer</span>{" "}
            <span className="text-primary">→</span>{" "}
            <span className="text-foreground">1</span>
          </span>
          <span>
            <span className="text-foreground">float</span>{" "}
            <span className="text-primary">→</span>{" "}
            <span className="text-foreground">0.0</span>
          </span>
          <span>
            <span className="text-foreground">boolean</span>{" "}
            <span className="text-primary">→</span>{" "}
            <span className="text-foreground">false</span>
          </span>
          <span>
            <span className="text-foreground">null</span>{" "}
            <span className="text-primary">→</span>{" "}
            <span className="text-foreground">null</span>
          </span>
          <span>
            <span className="text-foreground">array</span>{" "}
            <span className="text-primary">→</span>{" "}
            <span className="text-foreground">[ first-item-shape ]</span>
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-1 rounded-md border border-border bg-card/40 p-1">
          {([2, 4] as const).map((v) => (
            <button
              key={v}
              onClick={() => setIndent(v)}
              className={`font-mono text-xs px-2.5 py-1 rounded transition-colors ${
                indent === v
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {v} sp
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
          placeholder='Paste JSON to derive a skeleton from'
          tone={result.error ? "error" : input.trim() ? "success" : "default"}
          hint={
            input ? (
              <span className="text-muted-foreground">
                {formatBytes(byteLength(input))}
              </span>
            ) : null
          }
        />
        <EditorPanel
          label="skeleton.json"
          value={result.error ? "" : result.output}
          readOnly
          tone={result.error ? "error" : result.output ? "success" : "default"}
          placeholder="Skeleton appears here"
          actions={<CopyButton value={result.output} />}
          hint={
            result.error ? (
              <span className="text-destructive">! {result.error}</span>
            ) : result.output ? (
              <span className="text-muted-foreground">
                {formatBytes(byteLength(result.output))} · ready to copy
              </span>
            ) : null
          }
        />
      </div>
    </>
  );
}
