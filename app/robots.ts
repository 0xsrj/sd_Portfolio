import { MetadataRoute } from 'next';

const privatePaths = ['/vault/', '/api/admin/', '/private/'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: privatePaths },
      {
        userAgent: ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'GPTBot', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot'],
        allow: '/',
        disallow: privatePaths,
      },
    ],
    sitemap: 'https://surajdhal.com/sitemap.xml',
  };
}
