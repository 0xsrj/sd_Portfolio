"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";

export interface SkillTool {
  id: string;
  name: string;
  category: "ai" | "engineering" | "growth" | "seo";
  categoryLabel: string;
  role: string;
  brandColor: string;
  evidence: string;
  icon: React.ReactNode;
}

// =========================================================================
// ROW 1: AI & Cloud Infrastructure Marquee (Scrolls LEFT-TO-RIGHT)
// =========================================================================
export const row1Tools: SkillTool[] = [
  // 1. Vercel (Solid equilateral triangle in white + bold geometric sans)
  {
    id: "vercel",
    name: "Vercel",
    category: "engineering",
    categoryLabel: "Cloud Platform",
    role: "Edge Infrastructure & Serverless SSR",
    brandColor: "#FFFFFF",
    evidence: "Zero-latency edge rendering, preview branching, serverless functions, and production build optimization.",
    icon: (
      <div className="flex items-center gap-2.5">
        <svg className="h-6 w-6 shrink-0 fill-current text-text-primary" viewBox="0 0 24 24">
          <path d="m12 1.608 12 20.784H0Z" />
        </svg>
        <span className="font-bold tracking-tight text-xl text-text-primary">Vercel</span>
      </div>
    ),
  },

  // 2. GitHub (Authentic heavy grotesque wordmark only)
  {
    id: "github",
    name: "GitHub",
    category: "engineering",
    categoryLabel: "DevOps & Source",
    role: "Version Control & Automation CI/CD",
    brandColor: "#F4F0E8",
    evidence: "Trunk-based branch protection, Git workflows, automated auditing, and deployment triggers.",
    icon: (
      <div className="flex items-center">
        <span className="font-extrabold tracking-tighter text-2xl text-text-primary font-sans select-none">
          GitHub
        </span>
      </div>
    ),
  },



  // 5. Claude (Official Anthropic Terracotta 12-spoke Starburst)
  {
    id: "claude",
    name: "Claude",
    category: "ai",
    categoryLabel: "AI & Code Systems",
    role: "Full-Stack Development & Architecture",
    brandColor: "#D97757",
    evidence: "Complex full-stack architecture, zero-slop UI systems, high-density data mapping, and algorithmic reasoning.",
    icon: (
      <div className="flex items-center gap-2.5">
        <Image
          src="/brand-logos/claude.png"
          alt="Anthropic Claude"
          width={28}
          height={28}
          className="h-7 w-7 object-contain select-none filter drop-shadow-[0_2px_8px_rgba(217,119,87,0.35)]"
        />
        <span className="font-serif font-bold tracking-tight text-xl md:text-2xl text-text-primary">Claude</span>
      </div>
    ),
  },


  // 7. Supabase (Split emerald lightning bolt in #3ECF8E + lowercase supabase)
  {
    id: "supabase",
    name: "Supabase",
    category: "engineering",
    categoryLabel: "Backend & Database",
    role: "PostgreSQL, Auth & Row-Level Security",
    brandColor: "#3ECF8E",
    evidence: "Architected multi-tenant RLS schemas, public preview tiers, edge functions, and encrypted document vaults.",
    icon: (
      <div className="flex items-center gap-2.5">
        <svg className="h-6 w-6 shrink-0 text-[#3ECF8E]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M11.9 1.036c-.015-.986-1.26-1.41-1.874-.637L.764 12.05C-.33 13.427.65 15.455 2.409 15.455h9.579l.113 7.51c.014.985 1.259 1.408 1.873.636l9.262-11.653c1.093-1.375.113-3.403-1.645-3.403h-9.642z" />
        </svg>
        <span className="font-bold tracking-tight text-xl text-text-primary">supabase</span>
      </div>
    ),
  },

  // 8. OpenAI / ChatGPT (6-loop hexagonal blossom knot in #10A37F)
  {
    id: "chatgpt",
    name: "OpenAI",
    category: "ai",
    categoryLabel: "AI & Prompting",
    role: "Advanced Prompting & Synthesis",
    brandColor: "#10A37F",
    evidence: "Market research structuring, information synthesis, and executive summary drafting.",
    icon: (
      <div className="flex items-center gap-2.5">
        <svg className="h-6 w-6 shrink-0 text-[#10A37F]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" />
        </svg>
        <span className="font-bold tracking-tight text-xl text-text-primary">OpenAI</span>
      </div>
    ),
  },

  // 9. Antigravity (Official Rainbow Arch from Google DeepMind)
  {
    id: "antigravity",
    name: "Antigravity",
    category: "ai",
    categoryLabel: "Agentic Engineering",
    role: "Google DeepMind Coding Environment",
    brandColor: "#FF782A",
    evidence: "Full-stack pair programming, multi-tool MCP orchestration, live preview side-by-side loops, and taste engineering.",
    icon: (
      <div className="flex items-center gap-2.5">
        <Image
          src="/brand-logos/antigravity.png"
          alt="Google DeepMind Antigravity"
          width={32}
          height={28}
          className="h-7 w-auto object-contain select-none filter drop-shadow-[0_2px_8px_rgba(255,120,42,0.35)]"
        />
        <span className="font-bold tracking-tight text-xl md:text-2xl text-text-primary">Antigravity</span>
      </div>
    ),
  },

  // 10. Gemini (Official White Squircle with 3D Rainbow Star)
  {
    id: "gemini",
    name: "Gemini",
    category: "ai",
    categoryLabel: "Multimodal AI",
    role: "Multimodal Analysis & Search Grounding",
    brandColor: "#1BA1E3",
    evidence: "Document extraction, Google Grounding research synthesis, long-context data analysis, and workflow automation.",
    icon: (
      <div className="flex items-center gap-2.5">
        <Image
          src="/brand-logos/gemini.png"
          alt="Google Gemini"
          width={28}
          height={28}
          className="h-7 w-7 rounded-lg object-contain select-none shadow-[0_2px_8px_rgba(38,111,206,0.35)]"
        />
        <span className="font-semibold tracking-tight text-xl text-text-primary">Gemini</span>
      </div>
    ),
  },

  // 11. Cursor (Official 3D Isometric Arrow Cube Vector + Wordmark)
  {
    id: "cursor",
    name: "Cursor",
    category: "engineering",
    categoryLabel: "AI Code Editor",
    role: "Agentic AI Coding & Tab Autocomplete",
    brandColor: "#FFFFFF",
    evidence: "Full-stack development, multi-file codebase edits, terminal agent execution, and intelligent symbol refactoring.",
    icon: (
      <div className="flex items-center gap-2">
        <svg className="h-6 w-6 shrink-0 fill-current text-text-primary" viewBox="0 0 24 24">
          <path d="M11.503.131 1.891 5.678a.84.84 0 0 0-.42.726v11.188c0 .3.162.575.42.724l9.609 5.55a1 1 0 0 0 .998 0l9.61-5.55a.84.84 0 0 0 .42-.724V6.404a.84.84 0 0 0-.42-.726L12.497.131a1.01 1.01 0 0 0-.996 0M2.657 6.338h18.55c.263 0 .43.287.297.515L12.23 22.918c-.062.107-.229.064-.229-.06V12.335a.59.59 0 0 0-.295-.51l-9.11-5.257c-.109-.063-.064-.23.061-.23" />
        </svg>
        <span className="font-bold tracking-tight text-xl text-text-primary">Cursor</span>
      </div>
    ),
  },

  // 12. Lovable (Official Orange-to-Magenta Gradient Heart)
  {
    id: "lovable",
    name: "Lovable",
    category: "ai",
    categoryLabel: "AI Full-Stack Builder",
    role: "Prompt-to-Product Prototyping & Rapid MVP UI",
    brandColor: "#FF5722",
    evidence: "Rapid web application generation, instant full-stack scaffolding, interactive component prototyping, and GitHub sync.",
    icon: (
      <div className="flex items-center gap-2">
        <Image
          src="/brand-logos/lovable.png"
          alt="Lovable"
          width={28}
          height={28}
          className="h-7 w-auto object-contain select-none filter drop-shadow-[0_2px_8px_rgba(255,87,34,0.4)]"
        />
        <span className="font-bold tracking-tight text-xl text-text-primary">Lovable</span>
      </div>
    ),
  },

  // 13. Grok Bot (Official xAI Sphere Mark with Transparent Eye Slits)
  {
    id: "grok",
    name: "Grok Bot",
    category: "ai",
    categoryLabel: "Real-Time Search & Reasoning",
    role: "xAI Real-Time Intelligence & X Data Telemetry",
    brandColor: "#FFFFFF",
    evidence: "Real-time social sentiment synthesis, breaking technical trend extraction, and unfiltered algorithmic reasoning.",
    icon: (
      <div className="flex items-center gap-2">
        <Image
          src="/brand-logos/grok.png"
          alt="Grok Bot"
          width={28}
          height={28}
          className="h-7 w-auto object-contain select-none filter drop-shadow-[0_2px_8px_rgba(255,255,255,0.3)]"
        />
        <span className="font-bold tracking-tight text-xl text-text-primary">Grok</span>
      </div>
    ),
  },

  // 14. OpenRouter (Official Neon Lime-Green OR Mark + Wordmark)
  {
    id: "openrouter",
    name: "OpenRouter",
    category: "ai",
    categoryLabel: "Model Routing & LLMs",
    role: "Unified LLM Inference & Multi-Provider Fallbacks",
    brandColor: "#C8FF00",
    evidence: "Multi-model failover orchestration, rate-limit arbitrage across Claude, Gemini, and open models, and unified API keys.",
    icon: (
      <div className="flex items-center gap-2">
        <Image
          src="/brand-logos/openrouter-icon.png"
          alt="OpenRouter"
          width={38}
          height={28}
          className="h-7 w-auto object-contain select-none filter drop-shadow-[0_2px_8px_rgba(200,255,0,0.35)]"
        />
        <span className="font-bold tracking-tight text-xl text-text-primary">openrouter</span>
      </div>
    ),
  },

  // 15. Hugging Face (Official Smiling Yellow Emoji with Hands)
  {
    id: "huggingface",
    name: "Hugging Face",
    category: "ai",
    categoryLabel: "Open Source AI",
    role: "Model Hub & Open Weights Exploration",
    brandColor: "#FFD21E",
    evidence: "Open-source weight evaluation, fine-tuned transformer model testing, dataset exploration, and community Spaces deployment.",
    icon: (
      <div className="flex items-center gap-2.5">
        <Image
          src="/brand-logos/huggingface.png"
          alt="Hugging Face"
          width={30}
          height={28}
          className="h-7 w-auto object-contain select-none filter drop-shadow-[0_2px_8px_rgba(255,210,30,0.35)]"
        />
        <span className="font-bold tracking-tight text-xl text-text-primary">Hugging Face</span>
      </div>
    ),
  },

  // 16. 21st.dev (Official Isometric 21st Vector Emblem + Wordmark)
  {
    id: "twentyfirst",
    name: "21st.dev",
    category: "engineering",
    categoryLabel: "Component Registry",
    role: "Design System & Production UI Building Blocks",
    brandColor: "#FFFFFF",
    evidence: "Curated modern React/Tailwind component primitives, taste-engineered micro-interactions, and high-velocity UI architecture.",
    icon: (
      <div className="flex items-center gap-2">
        <svg className="h-6 w-auto text-text-primary fill-current" viewBox="0 0 119 32">
          <path fillRule="evenodd" clipRule="evenodd" d="M28.6566 0C30.497 0 31.9888 1.4924 31.9888 3.3334V23.6666C31.9888 23.8508 31.8397 24 31.6556 24H21.659C21.4751 24 21.326 24.1492 21.326 24.3334V31.6666C21.326 31.8508 21.1766 32 20.9927 32H3.33224C1.49188 32 0 30.5076 0 28.6666V24.3776C0 24.1434 0.123357 23.9264 0.324087 23.806L12.2965 16.6198C12.5684 16.4566 12.4772 16.0544 12.186 16.0052L12.126 16H0.333284C0.149149 16 0 15.8508 0 15.6666V8.3334C0 8.1492 0.149149 8 0.333284 8H12.9955C13.1794 8 13.3288 7.8508 13.3288 7.6666V0.333401C13.3288 0.149201 13.4779 0 13.6618 0H28.6566ZM13.6618 8C13.4779 8 13.3288 8.1492 13.3288 8.3334V23.6666C13.3288 23.8508 13.4779 24 13.6618 24H20.9927C21.1766 24 21.326 23.8508 21.326 23.6666V8.3334C21.326 8.1492 21.1766 8 20.9927 8H13.6618Z" />
          <path d="M43.9816 28.3889V23.5561L54.0043 15.7249C54.8043 15.0899 55.3925 14.5371 55.7689 14.0669C56.1454 13.5729 56.3923 13.0791 56.5101 12.5853C56.6276 12.0679 56.6864 11.4093 56.6864 10.6097C56.6864 9.3633 56.4277 8.5049 55.9101 8.0347C55.3925 7.5643 54.4396 7.3291 53.0515 7.3291C51.9926 7.3527 51.1927 7.5055 50.6517 7.7877C50.1341 8.0465 49.7812 8.4933 49.5929 9.1283C49.4047 9.7397 49.3224 10.6215 49.346 11.7739H44.0876C43.9463 8.9753 44.711 6.8471 46.3814 5.3889C48.0518 3.9309 50.3576 3.2019 53.2986 3.2019C56.0276 3.2019 58.1923 3.8251 59.7921 5.0715C61.392 6.2943 62.1919 8.1169 62.1919 10.5393C62.1919 12.2795 61.733 13.7963 60.8156 15.0899C59.8979 16.3597 58.345 17.8179 56.157 19.4641L51.7809 22.8153V24.2263H62.5094V28.3889H43.9816Z" />
          <path d="M69.4318 28.3893V12.6571H63.6066V8.71509L65.972 8.53908C67.2429 8.44528 68.1726 8.14029 68.761 7.62409C69.373 7.08449 69.7376 6.28669 69.8554 5.23089L70.032 3.75269H74.5862V28.3893H69.4318Z" />
          <path d="M87.55 28.8019C85.3656 28.8019 83.4748 28.4737 81.8776 27.8173C80.3039 27.1373 79.0826 26.1879 78.2135 24.9689C77.368 23.7263 76.9451 22.2729 76.9451 20.6085H82.5118C82.5587 22.0385 82.9464 23.0699 83.6743 23.7029C84.4261 24.3125 85.6944 24.6173 87.4794 24.6173C89.194 24.6173 90.4038 24.3945 91.1084 23.9491C91.8129 23.5037 92.1654 22.7417 92.1654 21.6633C92.1654 20.7959 91.9305 20.1629 91.4606 19.7645C91.0144 19.3425 90.1807 19.0025 88.9593 18.7447L84.4143 17.7953C82.0889 17.3263 80.3157 16.5175 79.0944 15.3689C77.8964 14.2201 77.2974 12.7667 77.2974 11.0085C77.2974 9.5081 77.7084 8.1717 78.5305 6.9997C79.3527 5.8041 80.5152 4.8781 82.0185 4.2217C83.5452 3.5417 85.3068 3.2019 87.3033 3.2019C89.2998 3.2019 91.0614 3.5301 92.588 4.1865C94.1383 4.8429 95.3363 5.7805 96.1818 6.9997C97.0509 8.1953 97.4853 9.5901 97.4853 11.1843H91.9187C91.8247 9.7777 91.4254 8.79311 90.7209 8.23031C90.0161 7.66771 88.8417 7.3865 87.1977 7.3865C85.6005 7.3865 84.4731 7.60911 83.8153 8.05451C83.1577 8.49991 82.8171 9.2619 82.7937 10.3403C82.7937 11.1373 83.0168 11.7469 83.463 12.1689C83.9329 12.5909 84.802 12.9307 86.0701 13.1887L90.4038 14.0325C92.8935 14.5015 94.7725 15.3219 96.0408 16.4941C97.3092 17.6429 97.9434 19.1081 97.9434 20.8897C97.9434 22.4135 97.5205 23.7733 96.675 24.9689C95.8529 26.1645 94.6551 27.1021 93.0813 27.7821C91.5312 28.4619 89.6872 28.8019 87.55 28.8019Z" />
          <path d="M110.714 28.3893H105.346V8.11689H97.9424V3.75269H118.117V8.11689H110.714V28.3893Z" />
        </svg>
        <span className="font-bold tracking-tight text-xl text-text-primary">.dev</span>
      </div>
    ),
  },

  // 17. Framer (Geometric blue F in #0055FF)
  {
    id: "framer",
    name: "Framer",
    category: "engineering",
    categoryLabel: "Motion Physics",
    role: "Spring Physics & Tactile Animations",
    brandColor: "#0055FF",
    evidence: "Implemented Kowalski spring mechanics (damping 26, stiffness 170), gesture tracking, and rolling counters.",
    icon: (
      <div className="flex items-center gap-2">
        <svg className="h-6 w-6 shrink-0 fill-current text-[#0055FF]" viewBox="0 0 24 24">
          <path d="M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z" />
        </svg>
        <span className="font-bold tracking-tight text-xl text-text-primary">Framer</span>
      </div>
    ),
  },
];

// =========================================================================
// ROW 2: Developer Skills & Tooling (Scrolls RIGHT-TO-LEFT — Opposite Direction)
// =========================================================================
export const row2Tools: SkillTool[] = [

  // 7. Figma (5-piece multi-colored geometric droplet)
  {
    id: "figma",
    name: "Figma",
    category: "growth",
    categoryLabel: "Product & UI Design",
    role: "Vector Prototyping & Design Systems",
    brandColor: "#F24E1E",
    evidence: "Wireframing user journeys, responsive auto-layout component specs, token definitions, and developer handoff.",
    icon: (
      <div className="flex items-center gap-2">
        <svg className="h-6 w-auto" viewBox="0 0 38 57" fill="none">
          <path d="M19 28.5C19 23.2533 23.2533 19 28.5 19C33.7467 19 38 23.2533 38 28.5C38 33.7467 33.7467 38 28.5 38C23.2533 38 19 33.7467 19 28.5Z" fill="#1ABCFE" />
          <path d="M0 47.5C0 42.2533 4.25329 38 9.5 38H19V47.5C19 52.7467 14.7467 57 9.5 57C4.25329 57 0 52.7467 0 47.5Z" fill="#0ACF83" />
          <path d="M19 0V19H28.5C33.7467 19 38 14.7467 38 9.5C38 4.25329 33.7467 0 28.5 0H19Z" fill="#FF7262" />
          <path d="M0 9.5C0 14.7467 4.25329 19 9.5 19H19V0H9.5C4.25329 0 0 4.25329 0 9.5Z" fill="#F24E1E" />
          <path d="M0 28.5C0 33.7467 4.25329 38 9.5 38H19V19H9.5C4.25329 19 0 23.2533 0 28.5Z" fill="#A259FF" />
        </svg>
        <span className="font-bold tracking-tight text-xl text-text-primary">Figma</span>
      </div>
    ),
  },

  // 8. VS Code (Blue folded infinity ribbon in #007ACC)
  {
    id: "vscode",
    name: "VS Code",
    category: "engineering",
    categoryLabel: "Developer Tooling",
    role: "Primary IDE & Extensions Ecosystem",
    brandColor: "#007ACC",
    evidence: "Configured LSP diagnostics, integrated Git blame tooling, custom debugger profiles, and snippet automations.",
    icon: (
      <div className="flex items-center gap-2">
        <svg className="h-6 w-6 shrink-0 fill-[#007ACC]" viewBox="0 0 24 24">
          <path d="M23.15 2.587L18.21.21a1.494 1.494 0 0 0-1.705.29l-9.46 8.63-4.12-3.128a.999.999 0 0 0-1.276.057L.327 7.261A1 1 0 0 0 .326 8.74L3.899 12 .326 15.26a1 1 0 0 0 .001 1.479L1.65 17.94a.999.999 0 0 0 1.276.057l4.12-3.128 9.46 8.63a1.492 1.492 0 0 0 1.704.29l4.94-2.377A1.5 1.5 0 0 0 24 20.06V3.939a1.5 1.5 0 0 0-.85-1.352zm-5.146 14.861L10.826 12l7.178-5.448v10.896z" />
        </svg>
        <span className="font-bold tracking-tight text-xl text-text-primary">VS Code</span>
      </div>
    ),
  },

  // Wispr Flow voice dictation
  {
    id: "wispr-flow",
    name: "Wispr Flow",
    category: "engineering",
    categoryLabel: "Voice Productivity",
    role: "Voice dictation and desktop workflows",
    brandColor: "#F4F0E8",
    evidence: "Voice-driven drafting, editing, and desktop workflow support.",
    icon: (
      <div className="flex items-center gap-2">
        <svg className="h-7 w-7 shrink-0 fill-current text-text-primary" viewBox="0 0 32 32" aria-hidden="true">
          <rect x="2" y="2" width="5" height="28" rx="2.5" />
          <rect x="10" y="10" width="5" height="18" rx="2.5" />
          <rect x="18" y="5" width="5" height="23" rx="2.5" />
          <rect x="26" y="2" width="5" height="28" rx="2.5" />
        </svg>
        <span className="font-bold tracking-tight text-xl text-text-primary">Wispr Flow</span>
      </div>
    ),
  },

  // 9. Canva (Official Cyan-to-Purple Script Wordmark)
  {
    id: "canva",
    name: "Canva",
    category: "growth",
    categoryLabel: "Brand & Creative",
    role: "Visual Brand Kits & Pitch Infographics",
    brandColor: "#00C4CC",
    evidence: "Designed social content packs, client audit infographics, presentation decks, and visual marketing assets.",
    icon: (
      <div className="flex items-center">
        <Image
          src="/brand-logos/canva.png"
          alt="Canva"
          width={76}
          height={28}
          className="h-7 w-auto object-contain select-none filter drop-shadow-[0_2px_10px_rgba(0,196,204,0.35)]"
        />
      </div>
    ),
  },

  // 10. Google Business Profile (Official Storefront Awning)
  {
    id: "gmb",
    name: "Google Business Profile",
    category: "seo",
    categoryLabel: "Local SEO",
    role: "Google Business Profile & Local Citations",
    brandColor: "#4285F4",
    evidence: "Local pack optimization, NAP consistency, local citation indexing, and customer review strategy for regional businesses.",
    icon: (
      <div className="flex items-center gap-2.5">
        <Image
          src="/brand-logos/gmb.png"
          alt="Google Business Profile"
          width={30}
          height={28}
          className="h-7 w-auto object-contain select-none filter drop-shadow-[0_2px_8px_rgba(66,133,244,0.35)]"
        />
        <span className="font-bold tracking-tight text-xl text-text-primary">Google Business</span>
      </div>
    ),
  },

  // 11. Meta Business Suite (Official Meta Loop in #0081FB + Typography)
  {
    id: "metabusiness",
    name: "Meta Business Suite",
    category: "growth",
    categoryLabel: "Paid & Social Ops",
    role: "Ad Campaign Management & Audience Telemetry",
    brandColor: "#0081FB",
    evidence: "Campaign budget optimization (CBO), creative A/B testing, pixel conversion tracking, and multi-channel lead funnels across Facebook & Instagram.",
    icon: (
      <div className="flex items-center gap-2.5">
        <svg className="h-6 w-6 shrink-0 fill-[#0081FB]" viewBox="0 0 24 24">
          <path d="M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z" />
        </svg>
        <span className="font-bold tracking-tight text-xl text-text-primary">Meta <span className="font-medium text-text-secondary text-lg">Business Suite</span></span>
      </div>
    ),
  },

  // HubSpot CRM and marketing workflows
  {
    id: "hubspot",
    name: "HubSpot",
    category: "growth",
    categoryLabel: "CRM & Marketing",
    role: "Lead management and marketing workflows",
    brandColor: "#FF5C35",
    evidence: "Contact organization, pipeline visibility, and marketing workflow support.",
    icon: (
      <div className="flex items-center gap-2">
        <svg className="h-7 w-7 shrink-0 fill-none stroke-[#FF5C35]" viewBox="0 0 32 32" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="16" cy="17" r="6" />
          <path d="M16 11V5m-3 0h6m-1 6 6-5m-1-2 3 3m-4 13 7 3m-2 2 2-4m-20-4-5-5m-2 2 3-3" />
          <circle cx="16" cy="4" r="2" fill="currentColor" />
          <circle cx="25" cy="4" r="2" fill="currentColor" />
          <circle cx="28" cy="24" r="2" fill="currentColor" />
          <circle cx="4" cy="11" r="2" fill="currentColor" />
        </svg>
        <span className="font-bold tracking-tight text-xl text-text-primary">HubSpot</span>
      </div>
    ),
  },

  // 12. Microsoft Excel (Official 3D Green Workbook Tile with White X)
  {
    id: "excel",
    name: "Microsoft Excel",
    category: "growth",
    categoryLabel: "Data Modeling & Analysis",
    role: "Lead Modeling, Pivot Analysis & Commercial Financials",
    brandColor: "#107C41",
    evidence: "Complex VLOOKUP/XLOOKUP lead models, automated financial projections, multi-tab commercial pricing matrices, and CRM export reconciliation.",
    icon: (
      <div className="flex items-center gap-2">
        <Image
          src="/brand-logos/excel.png"
          alt="Microsoft Excel"
          width={28}
          height={28}
          className="h-7 w-auto object-contain select-none filter drop-shadow-[0_2px_8px_rgba(16,124,65,0.4)]"
        />
        <span className="font-bold tracking-tight text-xl text-text-primary">Excel</span>
      </div>
    ),
  },

  // Power BI dashboards
  {
    id: "power-bi",
    name: "Power BI",
    category: "growth",
    categoryLabel: "Business Intelligence",
    role: "Dashboards and data visualization",
    brandColor: "#F2C811",
    evidence: "Business reporting, dashboard creation, and visual analysis.",
    icon: (
      <div className="flex items-center gap-2">
        <svg className="h-7 w-7 shrink-0" viewBox="0 0 32 32" aria-hidden="true">
          <rect x="17" y="2" width="12" height="28" rx="2" fill="#E6A700" />
          <rect x="8" y="10" width="12" height="20" rx="2" fill="#F2C811" />
          <rect x="1" y="18" width="11" height="12" rx="2" fill="#F8D64E" />
        </svg>
        <span className="font-bold tracking-tight text-xl text-text-primary">Power BI</span>
      </div>
    ),
  },

  // 13. PostHog (Official Colorful Hedgehog Spines + Wordmark)
  {
    id: "posthog",
    name: "PostHog",
    category: "growth",
    categoryLabel: "Analytics & Telemetry",
    role: "Product Analytics & Funnel Tracking",
    brandColor: "#F54E00",
    evidence: "Event instrumentation, visitor funnel telemetry, session replay without performance penalties on main-thread.",
    icon: (
      <div className="flex items-center">
        <Image
          src="/brand-logos/posthog-horizontal.png"
          alt="PostHog"
          width={122}
          height={28}
          className="h-7 w-auto object-contain select-none filter drop-shadow-[0_2px_10px_rgba(245,78,0,0.35)]"
        />
      </div>
    ),
  },

  // 14. Ahrefs (Official Blue Squircle App Icon + Wordmark)
  {
    id: "ahrefs",
    name: "Ahrefs",
    category: "seo",
    categoryLabel: "SEO & Growth",
    role: "Search Competition & Content Gap Research",
    brandColor: "#054ADA",
    evidence: "Competitor gap discovery, domain rating velocity monitoring, and high-intent commercial keyword targeting.",
    icon: (
      <div className="flex items-center gap-2.5">
        <Image
          src="/brand-logos/ahrefs.png"
          alt="Ahrefs"
          width={28}
          height={28}
          className="h-7 w-7 rounded-lg object-contain select-none filter drop-shadow-[0_2px_8px_rgba(5,74,218,0.4)]"
        />
        <span className="font-extrabold tracking-tight text-xl text-text-primary">
          <span className="text-[#FF7A00]">a</span>hrefs
        </span>
      </div>
    ),
  },

  // 15. Semrush (Fireball crown in #FF642D)
  {
    id: "semrush",
    name: "Semrush",
    category: "seo",
    categoryLabel: "Competitive Intelligence",
    role: "SERP Position Tracking & Trend Research",
    brandColor: "#FF642D",
    evidence: "Keyword clusters, search volume trajectory forecasting, and organic traffic attribution modeling.",
    icon: (
      <div className="flex items-center gap-2">
        <svg className="h-6 w-6 shrink-0 text-[#FF642D]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.698 11.911c0 .444-.226.516-.79.516-.596 0-.706-.1-.77-.554-.118-1.152-.896-2.13-2.201-2.24-.418-.034-.518-.19-.518-.706 0-.48.074-.708.446-.708 2.265.01 3.833 1.832 3.833 3.69v.002zm3.3 0c0-3.456-2.338-7.11-7.74-7.11H5.52c-.218 0-.354.11-.354.31 0 .109.082.209.156.26.388.31.97.654 1.73 1.036.743.372 1.323.616 1.903.852.246.1.336.208.336.344 0 .19-.136.308-.4.308H.372c-.254 0-.372.164-.372.326 0 .136.044.254.162.372.69.726 1.796 1.596 3.4 2.604 1.466.91 2.98 1.74 4.533 2.492.236.11.308.236.308.372-.008.154-.126.28-.4.28H4.1c-.216 0-.344.12-.344.3 0 .1.08.226.19.326.888.808 2.311 1.688 4.207 2.494 2.53 1.08 5.094 1.721 7.98 1.721 5.465 0 7.867-4.087 7.867-7.289l-.002.002zm-7.133 5.104c-2.794 0-5.132-2.276-5.132-5.114 0-2.794 2.33-5.04 5.132-5.04 2.863 0 5.111 2.24 5.111 5.04a5.086 5.086 0 0 1-5.111 5.114z" />
        </svg>
        <span className="font-extrabold tracking-tight text-xl text-text-primary">SEMrush</span>
      </div>
    ),
  },

  // 16. Moz (Official Electric Cyan MOZ Wordmark)
  {
    id: "moz",
    name: "Moz",
    category: "seo",
    categoryLabel: "Search Visibility & SERP",
    role: "Search Visibility & Keyword Research",
    brandColor: "#00A0DF",
    evidence: "Comparative search visibility, keyword research, and local ranking analysis.",
    icon: (
      <div className="flex items-center">
        <Image
          src="/brand-logos/moz.png"
          alt="Moz"
          width={84}
          height={28}
          className="h-7 w-auto object-contain select-none filter drop-shadow-[0_2px_8px_rgba(0,160,223,0.35)]"
        />
      </div>
    ),
  },

  // 17. Screaming Frog (SEO Spider in #48A23F)
  {
    id: "screamingfrog",
    name: "Screaming Frog",
    category: "seo",
    categoryLabel: "Technical SEO",
    role: "Technical SEO Crawling & Site Structure",
    brandColor: "#48A23F",
    evidence: "Diagnosed redirect chains, canonical anomalies, missing JSON-LD schema entities, and status code discrepancies.",
    icon: (
      <div className="flex items-center gap-2">
        <svg className="h-6 w-6 shrink-0 text-[#48A23F]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 3C8 3 5 6 5 9c0 2.2 1.2 4.2 3 5.3V21h8v-6.7c1.8-1.1 3-3.1 3-5.3 0-3-3-6-7-6zm-3 8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />
        </svg>
        <span className="font-bold tracking-tight text-xl text-text-primary">Screaming Frog</span>
      </div>
    ),
  },
];

// Unified list for modal lookup and external imports
export const skillTools: SkillTool[] = [...row1Tools, ...row2Tools];

export default function SkillsLogoShowcase() {
  const [selectedTool, setSelectedTool] = useState<SkillTool | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeModalRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!selectedTool) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedTool(null);
        return;
      }
      if (event.key !== 'Tab' || !modalRef.current) return;
      const focusable = Array.from(modalRef.current.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    closeModalRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus();
    };
  }, [selectedTool]);

  const renderMarqueeRow = (tools: SkillTool[], rowPrefix: string) =>
    Array.from({ length: 3 }, (_, copyIndex) => (
      <div
        key={`${rowPrefix}-set-${copyIndex}`}
        className="marquee-track-set flex shrink-0 items-center gap-14 pr-14"
        aria-hidden={copyIndex > 0}
      >
        {tools.map((tool) => (
          <button
            key={`${rowPrefix}-${copyIndex}-${tool.id}`}
            type="button"
            onClick={copyIndex === 0 ? () => setSelectedTool(tool) : undefined}
            tabIndex={copyIndex === 0 ? undefined : -1}
            className="group relative flex shrink-0 cursor-pointer items-center rounded-lg px-2 py-1 transition-transform duration-300 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-action select-none"
            aria-label={`View ${tool.name} proficiency details`}
          >
            <div className="flex items-center filter drop-shadow-sm group-hover:drop-shadow-[0_2px_14px_rgba(255,120,42,0.3)] transition-[filter]">
              {tool.icon}
            </div>
          </button>
        ))}
      </div>
    ));

  return (
    <section
      id="skills-stack"
      aria-label="Skills & Tools Knowledge Showcase"
      className="relative z-20 w-full overflow-hidden border-b border-border-subtle bg-canvas pt-10 pb-14 selection:bg-orange-action selection:text-white"
    >
      {/* 1. Header & Title */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 text-center">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-text-primary">
          Tools & Platforms Powering My Work
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-text-secondary max-w-xl mx-auto">
          Tools spanning AI coding systems, cloud infrastructure, full-stack frameworks, and growth strategy.
        </p>
      </div>

      {/* Bidirectional Keyframe Definitions for 60fps GPU Hardware Acceleration */}
      <style jsx global>{`
        @keyframes marquee-ltr {
          0% {
            transform: translate3d(-33.333333%, 0, 0);
          }
          100% {
            transform: translate3d(0%, 0, 0);
          }
        }
        @keyframes marquee-rtl {
          0% {
            transform: translate3d(0%, 0, 0);
          }
          100% {
            transform: translate3d(-33.333333%, 0, 0);
          }
        }
        .marquee-ltr-track {
          animation: marquee-ltr 28s linear infinite;
          will-change: transform;
          transform-style: preserve-3d;
          backface-visibility: hidden;
        }
        .marquee-rtl-track {
          animation: marquee-rtl 28s linear infinite;
          will-change: transform;
          transform-style: preserve-3d;
          backface-visibility: hidden;
        }
        .marquee-ltr-track:hover,
        .marquee-rtl-track:hover {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .marquee-ltr-track,
          .marquee-rtl-track {
            animation: none;
            transform: translate3d(0, 0, 0);
          }
          .marquee-track-set[aria-hidden="true"] {
            display: none;
          }
        }
      `}</style>

      {/* 2. Unified Container with Dual Marquee Rows and Edge Fade Masks */}
      <div
        className="relative flex flex-col w-full overflow-hidden py-4 gap-8 sm:gap-10 items-center justify-center select-none"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)",
        }}
      >
        {/* Dual fallback gradient overlay divs for maximum cross-browser depth */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-24 sm:w-36 md:w-48 bg-gradient-to-r from-canvas to-transparent z-10" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-24 sm:w-36 md:w-48 bg-gradient-to-l from-canvas to-transparent z-10" />

        {/* ------------------------------------------------------------------- */}
        {/* ROW 1: AI & Cloud Infrastructure (Scrolls LEFT-TO-RIGHT)           */}
        {/* ------------------------------------------------------------------- */}
        <div className="flex w-max items-center marquee-ltr-track">
          {renderMarqueeRow(row1Tools, "r1")}
        </div>

        {/* ------------------------------------------------------------------- */}
        {/* ROW 2: Developer Skills & Tooling (Scrolls RIGHT-TO-LEFT)           */}
        {/* ------------------------------------------------------------------- */}
        <div className="flex w-max items-center marquee-rtl-track">
          {renderMarqueeRow(row2Tools, "r2")}
        </div>
      </div>

      {/* 3. Interactive Tool Evidence Modal */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
        {selectedTool && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTool(null)}
              className="absolute inset-0 bg-black/70 backdrop-blur-md"
            />

            <motion.div
              ref={modalRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="selected-tool-title"
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 16 }}
              transition={{ type: "spring", damping: 26, stiffness: 220 }}
              className="relative w-full max-w-lg rounded-3xl border border-border-specular bg-surface p-6 sm:p-8 shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)] z-10"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-mono uppercase tracking-widest text-orange-action bg-orange-action/10 px-2.5 py-1 rounded-full border border-orange-action/30">
                  {selectedTool.categoryLabel}
                </span>

                <button
                  ref={closeModalRef}
                  type="button"
                  onClick={() => setSelectedTool(null)}
                  className="rounded-full p-2 text-text-muted hover:text-text-primary hover:bg-surface-sunken transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-action"
                  aria-label="Close details"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex items-center gap-3.5 mb-3">
                <div className="p-2.5 rounded-2xl bg-surface-sunken border border-border-subtle shadow-inner">
                  {selectedTool.icon}
                </div>
                <div>
                  <h3 id="selected-tool-title" className="text-xl font-black tracking-tight text-text-primary">
                    {selectedTool.name}
                  </h3>
                  <p className="text-xs font-medium text-orange-action">
                    {selectedTool.role}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-surface-sunken/80 border border-border-subtle p-4">
                <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted block mb-1">
                  Suraj&apos;s Hands-On Application:
                </span>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                  {selectedTool.evidence}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between pt-4 border-t border-border-subtle/80">
                <span className="text-[11px] font-mono text-text-muted">
                  Status: <span className="text-emerald-400 font-semibold">Active in Stack</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedTool(null)}
                  className="rounded-full bg-orange-action px-4 py-1.5 text-xs font-semibold text-white hover:bg-orange-hover active:scale-95 transition-all shadow-ember-glow"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
        </AnimatePresence>,
        document.body,
      )}
    </section>
  );
}
