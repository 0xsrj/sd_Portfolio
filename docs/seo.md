# Master SEO, AEO & Web Performance Checklist
**Domain:** `surajdhal.com`  
**Purpose:** Working master checklist and acceptance criteria for all public routes, components, and media.

---

## A. Technical SEO & Crawlability (Critical — Prior to Launch)
- [ ] **HTTP Status Codes**: Every published route returns `200 OK`; deleted/removed routes return `404` or `410 Gone`; permanent moves use `301` redirects.
- [ ] **Server-Side / Static Rendering**: Critical content and metadata are available in the initial HTML payload (not dependent on client-side JS rendering).
- [ ] **Crawlable Navigation**: Standard semantic `<a href="...">` links used across all pages; no reliance solely on `onClick` or custom divs for page navigation.
- [ ] **`robots.txt`**: Properly configured to allow crawling of public routes, styles, and assets, while disallowing private admin/vault routes (`/vault/*`, `/api/private/*`).
- [ ] **Indexing Directives**: Confirm production pages do not carry accidental `noindex` or `nofollow` directives.
- [ ] **Canonicalization & Hostname**: Canonical tags, internal links, and sitemaps agree on one preferred URL format (HTTPS, canonical domain `https://surajdhal.com`).
- [ ] **Health Checks**: Zero redirect chains, redirect loops, broken internal links, or orphan pages.
- [ ] **Error Handling**: Custom, user-friendly 404 page with clear navigation back to active sections.

---

## B. Sitemaps & Indexing
- [ ] **Automated `/sitemap.xml`**: Generated dynamically on build/publish.
- [ ] **Canonical Only**: Only 200-status, indexable canonical URLs are listed in `/sitemap.xml`.
- [ ] **Metadata Freshness**: Accurate `<lastmod>` timestamps updated only when meaningful content changes occur.
- [ ] **Search Console Submission**: Sitemaps linked in `robots.txt` (`Sitemap: https://surajdhal.com/sitemap.xml`) and submitted via Google Search Console.
- [ ] **Environment Protection**: Staging, preview, and local environments protected with authentication or `noindex`.

---

## C. Keyword Research, Content Quality & AEO
- [ ] **Search & Answer Engine Intent**: Map target queries (AI engineering, design systems, portfolio) directly to distinct URLs to prevent keyword cannibalization.
- [ ] **Meta Titles & Descriptions**:
  - Unique, compelling `<title>` tags (50–60 characters).
  - Distinct `<meta name="description">` tags (150–160 characters) accurately summarizing the page.
- [ ] **Heading Structure**: Single `<h1>` per page with semantic, unbroken hierarchy (`h1` → `h2` → `h3`).
- [ ] **Text Accessibility**: Core value propositions, project details, and stats exist as extractable HTML text, never flattened inside images.
- [ ] **First-Hand Experience (E-E-A-T)**: Clear case studies with actual methodologies, learnings, and verifiable outcomes from Suraj's work.
- [ ] **Spam Policy Compliance**: Differentiated, original insights; avoid thin, duplicate, or mass-produced AI fluff.

---

## D. Images, Fonts & Media Optimization
- [ ] **Modern Formats**: Serve images in modern formats (**AVIF** / **WebP**) with standard fallbacks.
- [ ] **Explicit Dimensions**: Every `<img>` tag specifies explicit `width` and `height` attributes to prevent Cumulative Layout Shift (CLS).
- [ ] **Responsive Sizing**: Use `srcset` and `sizes` attributes tailored to the user's viewport.
- [ ] **Descriptive Alt Text**: Contextually meaningful `alt` text for images; decorative illustrations use empty `alt=""`.
- [ ] **LCP Optimization**: Above-the-fold hero images / sun-wheel motifs are preloaded (`rel="preload"`) and **never** lazy-loaded.
- [ ] **Lazy-Loading**: Native `loading="lazy"` enabled for all below-the-fold media.
- [ ] **Font Delivery**: Self-hosted or Google Fonts loaded with `font-display: swap` and preconnected origins.

---

## E. Core Web Vitals & Performance (TRD Targets)

| Metric | Target (75th Percentile) | Description |
| :--- | :--- | :--- |
| **Largest Contentful Paint (LCP)** | **≤ 2.5s** | Speed of the main visible content load |
| **Interaction to Next Paint (INP)** | **≤ 200ms** | Responsiveness to user clicks and taps |
| **Cumulative Layout Shift (CLS)** | **≤ 0.1** | Visual stability during page load |

- [ ] **Asset Budgets**: Minify JS/CSS; audit third-party bundle sizes.
- [ ] **Render-Blocking Prevention**: Defer non-critical scripts; inline critical CSS if needed.
- [ ] **Device & Network Testing**: Test on throttled mobile devices and 3G/4G network profiles.
- [ ] **Motion Performance**: CSS hardware-accelerated transforms (`transform`, `opacity`) for animations; respect `prefers-reduced-motion`.

---

## F. Search Appearance & Structured Data (JSON-LD)
- [ ] **JSON-LD Schema**:
  - `WebSite` schema on homepage with site navigation.
  - `Person` schema for Suraj Dhal (verified biographical facts & education):
```json
{
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Suraj Dhal",
  "url": "https://surajdhal.com",
  "jobTitle": "Digital Marketer & Prompt Engineer",
  "worksFor": {
    "@type": "Organization",
    "name": "Surajdhal.com"
  },
  "birthDate": "2006-08-16",
  "birthPlace": {
    "@type": "Place",
    "name": "Bhubaneswar, Odisha, India"
  },
  "sameAs": [
    "https://github.com/",
    "https://linkedin.com/"
  ]
}
```
  - `Article` schema for Case Studies (e.g. Japanese Coffee Culture):
```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "How Coffee Became Part of Japanese Culture",
  "author": {
    "@type": "Person",
    "name": "Suraj Dhal"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Surajdhal.com",
    "url": "https://surajdhal.com"
  },
  "datePublished": "2026-01-01",
  "description": "An analytical case study tracing the historical adoption and cultural integration of coffee in Japan."
}
```
  - `BreadcrumbList` on subpages and project case studies.
- [ ] **Schema Accuracy**: Structured data matches visible, verifiable page content exactly.
- [ ] **Open Graph & Twitter Cards**:
  - `og:title`, `og:description`, `og:image`, `og:url`, `og:type`
  - `twitter:card` set to `summary_large_image`
- [ ] **Visual Branding**: Complete favicon suite (`favicon.ico`, apple-touch-icon, manifest).

---

## G. Authority & Professional Profiles
- [ ] **Verified Profiles**: Maintain two-way linking between official website (`surajdhal.com`) and GitHub, LinkedIn, Twitter/X, and 21st.dev profiles.
- [ ] **Link Integrity**: Avoid manipulative link practices; focus on organic editorial references from real open-source and design projects.

---

## H. Monitoring & Ongoing Maintenance
- [ ] **Google Search Console**: Domain ownership verified via DNS TXT record.
- [ ] **Visibility Agent Audits**: Run periodic local audits (`app/lib/agent.js`) to catch missing titles, empty alt text, broken links, or schema drift before deploying.
- [ ] **Analytics Setup**: Track meaningful conversions (project views, contact inquiries, vault demo logins) with privacy-respecting analytics.
