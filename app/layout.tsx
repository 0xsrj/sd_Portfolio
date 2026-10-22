import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';
import SmoothScrollProvider from '../components/ui/smooth-scroll';
import SiteHeader from '../components/ui/site-header';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Suraj Dhal — Digital Marketer & AI Systems Builder',
  description:
    'Personal multi-layer portfolio, curated knowledge graph, and private vault for Suraj Dhal. Built with Apple Pro obsidian aesthetics and 21st.dev motion.',
  metadataBase: new URL('https://surajdhal.com'),
  alternates: {
    canonical: 'https://surajdhal.com',
  },
  openGraph: {
    title: 'Suraj Dhal — Digital Marketer & AI Systems Builder',
    description:
      'Personal multi-layer portfolio, curated knowledge graph, and private vault for Suraj Dhal.',
    url: 'https://surajdhal.com',
    siteName: 'Surajdhal.com',
    images: [
      {
        url: '/assets/images/suraj-dhal-portrait.jpg',
        width: 1024,
        height: 1024,
        alt: 'Suraj Dhal — Digital Marketer & AI Systems Builder',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Suraj Dhal — Digital Marketer & AI Systems Builder',
    description:
      'Personal multi-layer portfolio, curated knowledge graph, and private vault for Suraj Dhal.',
    images: ['/assets/images/suraj-dhal-portrait.jpg'],
  },
};

const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Suraj Dhal',
  url: 'https://surajdhal.com',
  image: 'https://surajdhal.com/assets/images/suraj-dhal-portrait.jpg',
  jobTitle: 'Digital Marketer & Prompt Engineer',
  worksFor: {
    '@type': 'Organization',
    name: 'Surajdhal.com',
  },
  birthDate: '2006-08-16',
  birthPlace: {
    '@type': 'Place',
    name: 'Bhubaneswar, Odisha, India',
  },
  sameAs: ['https://github.com/', 'https://linkedin.com/'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="approved" className={`dark ${poppins.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </head>
      <body className="min-h-screen bg-canvas text-text-primary antialiased selection:bg-orange-action selection:text-white">
        <SmoothScrollProvider>
          <SiteHeader />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
