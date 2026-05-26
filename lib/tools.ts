export type Tool = {
  slug: string;
  name: string;
  description: string;
  command: string;
  category: ToolCategory;
};

export type ToolCategory = {
  key: string;
  label: string;
  blurb: string;
};

export const categories: ToolCategory[] = [
  {
    key: "json",
    label: "JSON",
    blurb: "Parse, transform, and inspect JSON.",
  },
];

export const tools: Tool[] = [
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    description: "Pretty-print JSON with configurable indentation.",
    command: "json fmt",
    category: categories[0],
  },
  {
    slug: "json-validator",
    name: "JSON Validator",
    description: "Validate JSON and pinpoint syntax errors by line.",
    command: "json lint",
    category: categories[0],
  },
  {
    slug: "json-minifier",
    name: "JSON Minifier",
    description: "Strip whitespace to produce compact JSON.",
    command: "json min",
    category: categories[0],
  },
  {
    slug: "json-yaml",
    name: "JSON ↔ YAML",
    description: "Convert between JSON and YAML in either direction.",
    command: "json yaml",
    category: categories[0],
  },
  {
    slug: "json-skeleton",
    name: "JSON Skeleton",
    description:
      "Derive a typed skeleton from JSON with placeholder default values.",
    command: "json skel",
    category: categories[0],
  },
  {
    slug: "json-key-diff",
    name: "JSON Key Diff",
    description:
      "Compare two JSON payloads by key paths — values are ignored, structure isn't.",
    command: "json diff",
    category: categories[0],
  },
];

export function getTool(slug: string): Tool | undefined {
  return tools.find((t) => t.slug === slug);
}

export function toolsByCategory() {
  return categories.map((category) => ({
    category,
    tools: tools.filter((t) => t.category.key === category.key),
  }));
}
