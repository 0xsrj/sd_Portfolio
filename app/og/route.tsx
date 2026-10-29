import { renderOgCard } from '../lib/og-card';

// Per-page share card: /og?title=...&subtitle=...
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const title = params.get('title')?.slice(0, 90) || undefined;
  const subtitle = params.get('subtitle')?.slice(0, 80) || undefined;
  const image = renderOgCard(title, subtitle);
  image.headers.set('Cache-Control', 'public, max-age=86400, immutable');
  return image;
}
