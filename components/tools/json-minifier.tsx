"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { byteLength, formatBytes, tryParseJson } from "@/lib/json-utils";
import { CopyButton } from "./copy-button";
import { EditorPanel } from "./editor-panel";

const SAMPLE = `{
  "name": "devkit",
  "tags": ["fast", "focused"],
  "settings": {
    "darkMode": true
  }
}`;

export function JsonMinifier() {
  const [input, setInput] = useState("");

  const result = useMemo(() => {
    if (!input.trim()) return { output: "", error: null as string | null };
    const parsed = tryParseJson(input);
    if (!parsed.ok) return { output: "", error: parsed.message };
    return { output: JSON.stringify(parsed.value), error: null };
  }, [input]);

  const inSize = byteLength(input);
  const outSize = byteLength(result.output);
  const savings =
    inSize > 0 && outSize > 0
      ? Math.max(0, Math.round(((inSize - outSize) / inSize) * 100))
      : 0;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="font-mono text-xs text-muted-foreground">
          Removes whitespace; preserves order of keys.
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
          placeholder="Paste JSON to minify"
          tone={result.error ? "error" : input.trim() ? "success" : "default"}
          hint={
            input ? (
              <span className="text-muted-foreground">
                {formatBytes(inSize)}
              </span>
            ) : null
          }
        />
        <EditorPanel
          label="minified.json"
          value={result.error ? "" : result.output}
          readOnly
          tone={result.error ? "error" : result.output ? "success" : "default"}
          placeholder="Minified output appears here"
          actions={<CopyButton value={result.output} />}
          hint={
            result.error ? (
              <span className="text-destructive">! {result.error}</span>
            ) : result.output ? (
              <span className="text-muted-foreground">
                {formatBytes(outSize)}{" "}
                <span className="text-primary">
                  · -{savings}% smaller
                </span>
              </span>
            ) : null
          }
        />
      </div>
    </>
  );
}
