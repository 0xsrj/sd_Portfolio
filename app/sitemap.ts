import { MetadataRoute } from 'next';
import manifest from '../docs/route-manifest.json';

// Only indexable routes from docs/route-manifest.json are listed.
export default function sitemap(): MetadataRoute.Sitemap {
  return manifest.routes
    .filter((route) => route.indexable)
    .map((route) => ({
      url: new URL(route.path, 'https://surajdhal.com').href,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: route.path === '/' ? 1 : 0.7,
    }));
}
