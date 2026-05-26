import { notFound } from "next/navigation";
import { ToolShell } from "@/components/tools/tool-shell";
import { JsonFormatter } from "@/components/tools/json-formatter";
import { JsonValidator } from "@/components/tools/json-validator";
import { JsonMinifier } from "@/components/tools/json-minifier";
import { JsonYaml } from "@/components/tools/json-yaml";
import { JsonSkeleton } from "@/components/tools/json-skeleton";
import { JsonKeyDiff } from "@/components/tools/json-key-diff";
import { getTool, tools } from "@/lib/tools";

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return {
    title: `${tool.name} — devkit`,
    description: tool.description,
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  return (
    <ToolShell tool={tool}>
      {slug === "json-formatter" && <JsonFormatter />}
      {slug === "json-validator" && <JsonValidator />}
      {slug === "json-minifier" && <JsonMinifier />}
      {slug === "json-yaml" && <JsonYaml />}
      {slug === "json-skeleton" && <JsonSkeleton />}
      {slug === "json-key-diff" && <JsonKeyDiff />}
    </ToolShell>
  );
}
