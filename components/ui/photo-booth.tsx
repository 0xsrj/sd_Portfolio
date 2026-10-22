"use client";

import React, { useState } from 'react';
import Image from 'next/image';

interface PhotoItem {
  id: string;
  title: string;
  category: string;
  src: string;
  alt: string;
  aspect: string;
  description: string;
}

const photos: PhotoItem[] = [
  {
    id: 'formal',
    title: 'Executive Studio Portrait',
    category: 'Formal Identity',
    src: '/assets/images/suraj-dhal-portrait.jpg',
    alt: 'Suraj Dhal — Digital Marketer & AI Systems Builder in navy suit',
    aspect: 'aspect-square',
    description: 'Formal executive portrait for strategic client advisory, academic credentials, and official corporate identity.',
  },
  {
    id: 'cinematic',
    title: 'Cinematic Widescreen',
    category: 'Creative Focus',
    src: '/assets/images/suraj-dhal-studio-landscape.png',
    alt: 'Suraj Dhal widescreen studio portrait',
    aspect: 'aspect-video',
    description: 'Widescreen studio profile representing strategic systems thinking, long-term brand equity, and AI architecture.',
  },
  {
    id: 'monochrome',
    title: 'Obsidian Monochrome',
    category: 'Editorial Pro',
    src: '/assets/images/suraj-dhal-monochrome.jpg',
    alt: 'Suraj Dhal high contrast black and white studio portrait',
    aspect: 'aspect-[3/2]',
    description: 'High-contrast black & white studio shot reflecting disciplined execution, minimalism, and focus.',
  },
];

export default function PhotoBooth() {
  const [activePhoto, setActivePhoto] = useState<PhotoItem>(photos[0]);

  return (
    <section id="photo-booth">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-action/30 bg-orange-action/10 px-3 py-1 text-xs font-semibold text-orange-action mb-2">
            <span>Tier 1 • Authentic Media</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-text-primary">
            Creator Photo Booth
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-text-secondary">
            Verified authentic photography of Suraj Dhal — zero synthetic slop, 100% authentic capture.
          </p>
        </div>

        {/* Tab Pills */}
        <div className="flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface p-1 shadow-sm">
          {photos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActivePhoto(photo)}
              className={`rounded-full px-3.5 py-1 text-xs font-medium active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-action transition-all ${
                activePhoto.id === photo.id
                  ? 'bg-orange-action text-white shadow-sm'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'
              }`}
            >
              {photo.category}
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Photo Display */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Active Large Stage */}
        <div className="lg:col-span-8">
          <div className="glass-panel group relative overflow-hidden rounded-3xl p-3 shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-all hover:border-orange-action/30">
            <div className="relative overflow-hidden rounded-2xl bg-surface-sunken">
              {/* Image Frame */}
              <div className={`relative w-full ${activePhoto.aspect} max-h-[520px]`}>
                <Image
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 65vw"
                  priority
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
              </div>

              {/* Top Specular Edge & Verified Badge */}
              <div className="absolute top-4 left-4 z-10 flex items-center gap-2 rounded-full border border-white/20 bg-black/60 px-3.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Zero AI Slop Verified</span>
              </div>

              {/* Bottom Caption Pill */}
              <div className="absolute bottom-4 inset-x-4 z-10 flex items-center justify-between rounded-xl border border-white/10 bg-black/60 p-3.5 backdrop-blur-md text-white">
                <div>
                  <h4 className="text-xs font-bold">{activePhoto.title}</h4>
                  <p className="text-[11px] text-white/70 line-clamp-1">{activePhoto.description}</p>
                </div>
                <span className="hidden sm:inline font-mono text-[10px] text-orange-action uppercase tracking-wider font-semibold">
                  Bhubaneswar • Studio
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Thumbnail Selector Column */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-1">
            All Verified Captures
          </div>

          {photos.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActivePhoto(item)}
              className={`glass-panel group flex items-center gap-4 rounded-2xl p-3 text-left transition-all ${
                activePhoto.id === item.id
                  ? 'border-orange-action/60 bg-surface-elevated shadow-ember-glow/20'
                  : 'hover:border-border-specular'
              }`}
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-surface-sunken">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="64px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <div className="flex flex-col">
                <span className="text-xs font-semibold text-text-primary group-hover:text-orange-action transition-colors">
                  {item.title}
                </span>
                <span className="text-[11px] text-text-muted">{item.category}</span>
                <span className="mt-1 text-[10px] font-mono text-emerald-400">Authentic Human Media</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
