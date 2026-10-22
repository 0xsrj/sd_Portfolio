import type { Metadata } from 'next';
import HeroToolsTransitionLab from '@/components/experiments/hero-tools-transition-lab';
import ScrollDepthReveal from '@/components/ui/scroll-depth-reveal';

export const metadata: Metadata = {
  title: 'Hero to Tools Transition Lab | Suraj Dhal',
  description: 'Explore three scroll-based transition concepts between the full-screen portrait hero and tools marquee on Suraj Dhal’s portfolio.',
  robots: { index: false, follow: false },
};

export default function HeroToolsTransitionLabPage() {
  return (
    <ScrollDepthReveal>
      <HeroToolsTransitionLab />
    </ScrollDepthReveal>
  );
}
