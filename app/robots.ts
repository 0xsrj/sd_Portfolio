import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/vault/',          // Restrict Tier 3 Admin Vault dashboard
          '/api/admin/',      // Restrict admin API routes
          '/private/',        // Restrict internal workspace paths
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: ['/vault/'],
      },
    ],
    sitemap: 'https://surajdhal.com/sitemap.xml',
  };
}
