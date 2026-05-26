"use client";

import { useMemo, useState } from "react";
import { Minus, Plus, Equal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  collectKeyPaths,
  diffKeys,
  tryParseJson,
  type JsonValue,
} from "@/lib/json-utils";
import { CopyButton } from "./copy-button";
import { EditorPanel } from "./editor-panel";

const LEFT_SAMPLE = `{
  "id": 42,
  "name": "Ada",
  "address": {
    "city": "London",
    "zip": "NW1"
  },
  "tags": ["math", "computing"]
}`;

const RIGHT_SAMPLE = `{
  "id": 99,
  "name": "Grace",
  "email": "grace@example.com",
  "address": {
    "city": "New York",
    "country": "US"
  },
  "tags": ["navy"]
}`;

type Mode = "all" | "diff" | "only-left" | "only-right" | "common";

export function JsonKeyDiff() {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [mode, setMode] = useState<Mode>("diff");

  const parsed = useMemo(() => {
    const l = left.trim() ? tryParseJson<JsonValue>(left) : null;
    const r = right.trim() ? tryParseJson<JsonValue>(right) : null;
    return { l, r };
  }, [left, right]);

  const leftError =
    parsed.l && !parsed.l.ok ? parsed.l.message : null;
  const rightError =
    parsed.r && !parsed.r.ok ? parsed.r.message : null;

  const diff = useMemo(() => {
    if (!parsed.l?.ok || !parsed.r?.ok) return null;
    const lKeys = collectKeyPaths(parsed.l.value);
    const rKeys = collectKeyPaths(parsed.r.value);
    return diffKeys(lKeys, rKeys);
  }, [parsed]);

  const visibleRows = useMemo(() => {
    if (!diff) return [] as { kind: "left" | "right" | "common"; path: string }[];
    const rows: { kind: "left" | "right" | "common"; path: string }[] = [];
    if (mode === "all" || mode === "diff" || mode === "only-left") {
      rows.push(...diff.onlyLeft.map((p) => ({ kind: "left" as const, path: p })));
    }
    if (mode === "all" || mode === "diff" || mode === "only-right") {
      rows.push(...diff.onlyRight.map((p) => ({ kind: "right" as const, path: p })));
    }
    if (mode === "all" || mode === "common") {
      rows.push(...diff.common.map((p) => ({ kind: "common" as const, path: p })));
    }
    return rows.sort((a, b) => a.path.localeCompare(b.path));
  }, [diff, mode]);

  const reportText = useMemo(() => {
    if (!diff) return "";
    const lines: string[] = [];
    for (const p of diff.onlyLeft) lines.push(`- ${p}`);
    for (const p of diff.onlyRight) lines.push(`+ ${p}`);
    if (mode === "all" || mode === "common") {
      for (const p of diff.common) lines.push(`  ${p}`);
    }
    return lines.join("\n");
  }, [diff, mode]);

  function loadSample() {
    setLeft(LEFT_SAMPLE);
    setRight(RIGHT_SAMPLE);
  }

  function clearAll() {
    setLeft("");
    setRight("");
  }

  return (
    <>
      <div className="rounded-lg border border-border/60 bg-card/30 p-4 mb-4 font-mono text-xs text-muted-foreground">
        <div className="text-primary mb-1">// path notation</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
          <span>
            <span className="text-foreground">user.address.city</span> — nested object key
          </span>
          <span>
            <span className="text-foreground">tags[*]</span> — array element shape (merged)
          </span>
          <span>
            <span className="text-foreground">users[*].name</span> — key inside array items
          </span>
          <span>
            Values are ignored. Only keys are compared.
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="font-mono text-xs text-muted-foreground">
          Paste two JSON payloads to compare their structure.
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="font-mono text-xs"
            onClick={loadSample}
          >
            Load sample
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="font-mono text-xs"
            onClick={clearAll}
          >
            Clear
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <EditorPanel
          label="left.json"
          value={left}
          onChange={setLeft}
          placeholder="Paste the first JSON payload"
          tone={leftError ? "error" : left.trim() ? "success" : "default"}
          hint={
            leftError ? (
              <span className="text-destructive">! {leftError}</span>
            ) : null
          }
        />
        <EditorPanel
          label="right.json"
          value={right}
          onChange={setRight}
          placeholder="Paste the second JSON payload"
          tone={rightError ? "error" : right.trim() ? "success" : "default"}
          hint={
            rightError ? (
              <span className="text-destructive">! {rightError}</span>
            ) : null
          }
        />
      </div>

      <div className="rounded-lg border border-border bg-card/50 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-border/60">
          <div className="flex items-center gap-1 rounded-md border border-border bg-background/50 p-1">
            {(
              [
                ["diff", "differences"],
                ["all", "all keys"],
                ["only-left", "only left"],
                ["only-right", "only right"],
                ["common", "common"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                onClick={() => setMode(value)}
                className={`font-mono text-xs px-2.5 py-1 rounded transition-colors ${
                  mode === value
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {diff ? (
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="text-destructive">
                <Minus className="inline size-3" /> {diff.onlyLeft.length}
              </span>
              <span className="text-primary">
                <Plus className="inline size-3" /> {diff.onlyRight.length}
              </span>
              <span className="text-muted-foreground">
                <Equal className="inline size-3" /> {diff.common.length}
              </span>
              <CopyButton value={reportText} label="Copy report" />
            </div>
          ) : null}
        </div>

        <div className="font-mono text-sm">
          {!diff ? (
            <div className="px-4 py-10 text-center text-muted-foreground">
              {leftError || rightError
                ? "Fix the input errors above to see the diff."
                : "Awaiting two valid JSON payloads…"}
            </div>
          ) : visibleRows.length === 0 ? (
            <div className="px-4 py-10 text-center text-muted-foreground">
              {mode === "diff" && diff.onlyLeft.length + diff.onlyRight.length === 0
                ? "Identical key structure on both sides."
                : "No keys match the current filter."}
            </div>
          ) : (
            <ul className="divide-y divide-border/40">
              {visibleRows.map((row) => (
                <li
                  key={`${row.kind}-${row.path}`}
                  className={`flex items-center gap-3 px-4 py-2 ${
                    row.kind === "left"
                      ? "bg-destructive/5"
                      : row.kind === "right"
                        ? "bg-primary/5"
                        : ""
                  }`}
                >
                  <span
                    className={`w-4 text-center select-none ${
                      row.kind === "left"
                        ? "text-destructive"
                        : row.kind === "right"
                          ? "text-primary"
                          : "text-muted-foreground/50"
                    }`}
                  >
                    {row.kind === "left" ? "-" : row.kind === "right" ? "+" : " "}
                  </span>
                  <span
                    className={
                      row.kind === "common"
                        ? "text-muted-foreground"
                        : "text-foreground"
                    }
                  >
                    {row.path}
                  </span>
                  {row.kind !== "common" ? (
                    <span className="ml-auto text-[10px] uppercase tracking-wider text-muted-foreground">
                      {row.kind === "left" ? "left only" : "right only"}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
