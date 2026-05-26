export type ParseSuccess<T> = { ok: true; value: T };
export type ParseFailure = {
  ok: false;
  message: string;
  line?: number;
  column?: number;
  position?: number;
};
export type ParseResult<T> = ParseSuccess<T> | ParseFailure;

export function tryParseJson<T = unknown>(input: string): ParseResult<T> {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, message: "Input is empty." };
  }
  try {
    return { ok: true, value: JSON.parse(trimmed) as T };
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    const positionMatch = raw.match(/position\s+(\d+)/i);
    const lineColMatch = raw.match(/line\s+(\d+)\s+column\s+(\d+)/i);

    let line: number | undefined;
    let column: number | undefined;
    let position: number | undefined;

    if (lineColMatch) {
      line = Number(lineColMatch[1]);
      column = Number(lineColMatch[2]);
    } else if (positionMatch) {
      position = Number(positionMatch[1]);
      const before = input.slice(0, position);
      const lines = before.split("\n");
      line = lines.length;
      column = lines[lines.length - 1].length + 1;
    }

    return { ok: false, message: raw, line, column, position };
  }
}

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [k: string]: JsonValue };

export function buildSkeleton(value: JsonValue): JsonValue {
  if (value === null) return null;
  if (Array.isArray(value)) {
    if (value.length === 0) return [];
    return [buildSkeleton(value[0])];
  }
  if (typeof value === "object") {
    const out: { [k: string]: JsonValue } = {};
    for (const key of Object.keys(value)) {
      out[key] = buildSkeleton((value as { [k: string]: JsonValue })[key]);
    }
    return out;
  }
  if (typeof value === "string") return "";
  if (typeof value === "number") {
    return Number.isInteger(value) ? 1 : 0.0;
  }
  if (typeof value === "boolean") return false;
  return null;
}

export function collectKeyPaths(value: JsonValue, prefix = ""): Set<string> {
  const out = new Set<string>();
  walk(value, prefix, out);
  return out;
}

function walk(value: JsonValue, prefix: string, out: Set<string>) {
  if (Array.isArray(value)) {
    const arrPrefix = prefix ? `${prefix}[*]` : "[*]";
    for (const item of value) {
      walk(item, arrPrefix, out);
    }
    return;
  }
  if (value && typeof value === "object") {
    for (const key of Object.keys(value)) {
      const path = prefix ? `${prefix}.${key}` : key;
      out.add(path);
      walk((value as { [k: string]: JsonValue })[key], path, out);
    }
  }
}

export type KeyDiff = {
  onlyLeft: string[];
  onlyRight: string[];
  common: string[];
};

export function diffKeys(left: Set<string>, right: Set<string>): KeyDiff {
  const onlyLeft: string[] = [];
  const onlyRight: string[] = [];
  const common: string[] = [];
  for (const k of left) {
    if (right.has(k)) common.push(k);
    else onlyLeft.push(k);
  }
  for (const k of right) {
    if (!left.has(k)) onlyRight.push(k);
  }
  const sortFn = (a: string, b: string) => a.localeCompare(b);
  return {
    onlyLeft: onlyLeft.sort(sortFn),
    onlyRight: onlyRight.sort(sortFn),
    common: common.sort(sortFn),
  };
}

export function countLines(input: string) {
  if (!input) return 0;
  return input.split("\n").length;
}

export function byteLength(input: string) {
  return new TextEncoder().encode(input).length;
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}
