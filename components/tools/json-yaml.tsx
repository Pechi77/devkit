"use client";

import { useMemo, useState } from "react";
import yaml from "js-yaml";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { byteLength, formatBytes, tryParseJson } from "@/lib/json-utils";
import { CopyButton } from "./copy-button";
import { EditorPanel } from "./editor-panel";

type Direction = "json-to-yaml" | "yaml-to-json";

const JSON_SAMPLE = `{
  "service": "api",
  "replicas": 3,
  "ports": [8080, 8443],
  "env": { "NODE_ENV": "production" }
}`;

const YAML_SAMPLE = `service: api
replicas: 3
ports:
  - 8080
  - 8443
env:
  NODE_ENV: production
`;

export function JsonYaml() {
  const [direction, setDirection] = useState<Direction>("json-to-yaml");
  const [input, setInput] = useState("");

  const result = useMemo(() => {
    if (!input.trim()) return { output: "", error: null as string | null };
    try {
      if (direction === "json-to-yaml") {
        const parsed = tryParseJson(input);
        if (!parsed.ok) return { output: "", error: parsed.message };
        const out = yaml.dump(parsed.value, {
          indent: 2,
          lineWidth: 100,
          noRefs: true,
        });
        return { output: out, error: null };
      }
      const value = yaml.load(input);
      return { output: JSON.stringify(value, null, 2), error: null };
    } catch (err) {
      return {
        output: "",
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }, [direction, input]);

  function swapDirection() {
    setDirection((d) => (d === "json-to-yaml" ? "yaml-to-json" : "json-to-yaml"));
    setInput(result.output);
  }

  const inputLabel = direction === "json-to-yaml" ? "input.json" : "input.yaml";
  const outputLabel =
    direction === "json-to-yaml" ? "output.yaml" : "output.json";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <Tabs value={direction} onValueChange={(v) => setDirection(v as Direction)}>
          <TabsList className="font-mono">
            <TabsTrigger value="json-to-yaml">JSON → YAML</TabsTrigger>
            <TabsTrigger value="yaml-to-json">YAML → JSON</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="font-mono text-xs"
            onClick={swapDirection}
            disabled={!result.output}
          >
            <ArrowLeftRight className="size-3.5" />
            Swap
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="font-mono text-xs"
            onClick={() =>
              setInput(direction === "json-to-yaml" ? JSON_SAMPLE : YAML_SAMPLE)
            }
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
          label={inputLabel}
          value={input}
          onChange={setInput}
          placeholder={
            direction === "json-to-yaml"
              ? "Paste JSON here"
              : "Paste YAML here"
          }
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
          label={outputLabel}
          value={result.error ? "" : result.output}
          readOnly
          tone={result.error ? "error" : result.output ? "success" : "default"}
          placeholder="Converted output appears here"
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
