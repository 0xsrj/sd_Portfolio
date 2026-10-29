import type { Metadata } from 'next';
import { ogSize } from './og-card';

// Builds page-specific Open Graph + Twitter tags with a page-specific 1200x630 card.
export function shareMeta(title: string, description: string, path: string, cardTitle = title): Metadata {
  const url = `/og?title=${encodeURIComponent(cardTitle)}`;
  const image = { url, ...ogSize, alt: title };
  return {
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: 'Surajdhal.com', type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [url] },
  };
}
