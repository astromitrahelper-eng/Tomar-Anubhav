import type { ShayariPost, SiteSettings } from '../types';

function upsertMeta(selector: string, attrName: 'name' | 'property', attrVal: string, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applySeoMetadata(params: {
  title: string;
  description: string;
  image?: string;
  path: string;
  settings: SiteSettings;
  post?: ShayariPost | null;
}) {
  const { title, description, image, path, settings, post } = params;
  const origin = window.location.origin;
  const canonicalUrl = `${origin}${path}`;
  const ogImage = image
    ? image.startsWith('http')
      ? image
      : `${origin}${image}`
    : settings.ogImageUrl.startsWith('http')
      ? settings.ogImageUrl
      : `${origin}${settings.ogImageUrl}`;

  document.title = title;
  upsertMeta('meta[name="description"]', 'name', 'description', description);
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  upsertMeta('meta[property="og:image"]', 'property', 'og:image', ogImage);
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

  let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;

  if (settings.googleSearchConsoleToken) {
    upsertMeta(
      'meta[name="google-site-verification"]',
      'name',
      'google-site-verification',
      settings.googleSearchConsoleToken
    );
  }

  // Schema.org JSON-LD
  const ldScript = document.getElementById('schema-org-ld');
  if (ldScript) {
    const schema = post
      ? {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          headline: post.title,
          text: post.content,
          inLanguage: post.language,
          datePublished: post.publishedDate,
          author: {
            '@type': 'Person',
            name: post.authorName,
          },
          publisher: {
            '@type': 'Organization',
            name: 'Tomar Anubhav',
          },
          image: ogImage,
          url: canonicalUrl,
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Tomar Anubhav',
          alternateName: 'তোমাৰ অনুভৱ',
          description,
          url: canonicalUrl,
        };
    ldScript.textContent = JSON.stringify(schema);
  }

  // Load Google Analytics only if a real Measurement ID is configured
  if (settings.googleAnalyticsId && /^G-[A-Z0-9]+$/i.test(settings.googleAnalyticsId.trim())) {
    const gaId = settings.googleAnalyticsId.trim();
    if (!document.getElementById('ga4-script')) {
      const s = document.createElement('script');
      s.id = 'ga4-script';
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(s);

      const inline = document.createElement('script');
      inline.id = 'ga4-inline';
      inline.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`;
      document.head.appendChild(inline);
    }
  }
}
