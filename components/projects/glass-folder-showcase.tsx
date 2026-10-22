"use client";

import GlassFolder, { FolderFile } from "../ui/glass-folder-cards";

const seoGrowthFiles: FolderFile[] = [
  { name: "5-Stage SEO Framework", meta: "Detect → Diagnose → Prescribe", art: "ember" },
  { name: "Content Strategy & Keywords", meta: "Intent Mapping & Plan", art: "aurora" },
  { name: "Technical SEO Recommendations", meta: "Structure & Search Visibility", art: "dusk" },
];

const webBuildFiles: FolderFile[] = [
  { name: "Dr Sunil Kumar Dhal Portal", meta: "Antigravity & Claude Code", art: "glacier" },
  { name: "Dr Sharanika Dhal Portal", meta: "Domain & Site Security Setup", art: "obsidian-orange" },
  { name: "PRD & TRD Documentation.md", meta: "Structured Markdown Docs", art: "verdant" },
  { name: "Next.js Semantic Core", meta: "Sub-Second Fast Loading" },
];

export default function GlassFolderShowcase() {
  return (
    <div className="relative mt-8 flex flex-wrap items-center justify-center gap-10 lg:justify-between">
      <GlassFolder
        label="SEO & Growth Strategy"
        meta="scaleOXpert · 5-Stage System"
        tone="dark"
        art="ember"
        seed={24}
        files={seoGrowthFiles}
        width={310}
      />

      <GlassFolder
        label="Web Development"
        meta="Independent Portfolio Project"
        tone="dark"
        art="glacier"
        seed={42}
        files={webBuildFiles}
        width={310}
      />
    </div>
  );
}
