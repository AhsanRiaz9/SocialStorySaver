import type { FaqItem } from '../components/FaqSection.astro';

export interface BreadcrumbItem {
  label: string;
  href: string;
}

const DEFAULT_SITE = 'https://socialstorysaver.com';

export function normalizeCanonicalUrl(pathOrUrl: string, siteOrigin = DEFAULT_SITE): string {
  const origin = siteOrigin.replace(/\/$/, '');
  if (/^https?:\/\//i.test(pathOrUrl)) {
    const parsed = new URL(pathOrUrl);
    const p = parsed.pathname;
    if (p !== '/' && !p.endsWith('/') && !/\.[a-z0-9]+$/i.test(p)) {
      parsed.pathname = `${p}/`;
    }
    return parsed.toString();
  }

  let normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  if (normalized !== '/' && !normalized.endsWith('/') && !/\.[a-z0-9]+$/i.test(normalized)) {
    normalized = `${normalized}/`;
  }
  return `${origin}${normalized}`;
}

export function buildWebsiteSchemas(siteOrigin = DEFAULT_SITE) {
  const origin = siteOrigin.replace(/\/$/, '');
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'SocialStorySaver',
      alternateName: 'SSS',
      url: `${origin}/`,
      logo: `${origin}/images/story-saver-hero-preview.png`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'SocialStorySaver (SSS)',
      alternateName: 'Story Saver',
      url: `${origin}/`,
    },
  ];
}

export function buildBreadcrumbSchema(
  items: BreadcrumbItem[],
  siteOrigin = DEFAULT_SITE
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      item: normalizeCanonicalUrl(item.href, siteOrigin),
    })),
  };
}

export function buildToolSchemas(options: {
  name: string;
  description: string;
  url: string;
  faqs: FaqItem[];
}) {
  const canonicalUrl = normalizeCanonicalUrl(options.url);

  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: options.name,
    description: options.description,
    url: canonicalUrl,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: options.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return [webAppSchema, faqSchema];
}
