import { useEffect } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingControls } from './components/FloatingControls';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PageBackHomeBar } from './components/PageBackHomeBar';
import { AppProvider, useApp } from './context/AppContext';
import { RouterProvider, useRouter } from './lib/router';
import { applySeoMetadata } from './lib/seo';
import { AdminPage } from './pages/AdminPage';
import { ArchivePage } from './pages/ArchivePage';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { SingleShayariPage } from './pages/SingleShayariPage';
import {
  AboutPage,
  ContactPage,
  LegalPage,
  NotFoundPage,
  SitemapPage,
} from './pages/StaticPages';
import { SubmitShayariPage } from './pages/SubmitShayariPage';

const CATEGORY_ROUTE_SLUGS = new Set([
  'love-shayari',
  'sad-shayari',
  'romantic-shayari',
  'friendship-shayari',
  'life-shayari',
  'motivational-quotes',
  'assamese-shayari',
  'hindi-shayari',
  'english-poetry',
  'birthday-wishes',
  'anniversary-wishes',
]);

function AppRoutes() {
  const { pathname } = useRouter();
  const { allPosts, categories, siteSettings } = useApp();

  const cleanPath = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';
  const slugSegment = cleanPath.startsWith('/') ? cleanPath.slice(1) : cleanPath;

  const isSinglePost = cleanPath.startsWith('/shayari/') && cleanPath.length > '/shayari/'.length;
  const singlePostSlug = isSinglePost ? cleanPath.slice('/shayari/'.length) : '';
  const activePost = isSinglePost ? allPosts.find((p) => p.slug === singlePostSlug) : null;

  const isCategoryRoute =
    CATEGORY_ROUTE_SLUGS.has(slugSegment) || categories.some((c) => c.slug === slugSegment);

  // Sync dynamic SEO meta tags, canonical URL, OpenGraph, and JSON-LD
  useEffect(() => {
    if (isSinglePost && activePost) {
      applySeoMetadata({
        title: activePost.metaTitle || `${activePost.title} | Tomar Anubhav`,
        description: activePost.metaDescription || activePost.excerpt || siteSettings.metaDescription,
        image: activePost.featuredImage,
        path: cleanPath,
        settings: siteSettings,
        post: activePost,
      });
      return;
    }

    if (isCategoryRoute) {
      const cat = categories.find((c) => c.slug === slugSegment);
      applySeoMetadata({
        title: cat ? `${cat.name} (${cat.assameseName}) – Tomar Anubhav` : siteSettings.siteTitle,
        description: cat ? cat.description : siteSettings.metaDescription,
        image: cat?.featuredImage,
        path: cleanPath,
        settings: siteSettings,
      });
      return;
    }

    const staticTitles: Record<string, { title: string; desc: string }> = {
      '/': {
        title: siteSettings.siteTitle,
        desc: siteSettings.metaDescription,
      },
      '/shayari': {
        title: 'All Shayari, Poetry & Quotes – Tomar Anubhav',
        desc: 'Browse the complete collection of Assamese, Hindi, and English Shayari and poetry on Tomar Anubhav.',
      },
      '/search': {
        title: 'Search Shayari & Saved Verses – Tomar Anubhav',
        desc: 'Search heartfelt Shayari, poetry, quotes, and saved favourites on Tomar Anubhav.',
      },
      '/submit': {
        title: 'Submit Your Shayari – Tomar Anubhav',
        desc: 'Share your original Assamese, Hindi, or English Shayari and poetry for editorial moderation.',
      },
      '/about': {
        title: 'About Us – Tomar Anubhav (তোমাৰ অনুভৱ)',
        desc: 'Learn about Tomar Anubhav, our poetic mission, editorial moderation, and featured writers.',
      },
      '/contact': {
        title: 'Contact Us – Tomar Anubhav',
        desc: 'Reach out to the Tomar Anubhav editorial team for collaborations, inquiries, and feedback.',
      },
      '/privacy-policy': {
        title: 'Privacy Policy – Tomar Anubhav',
        desc: 'Privacy Policy detailing how Tomar Anubhav protects reader and subscriber information.',
      },
      '/terms-and-conditions': {
        title: 'Terms & Conditions – Tomar Anubhav',
        desc: 'Terms & Conditions governing reading, sharing, and submitting content on Tomar Anubhav.',
      },
      '/disclaimer': {
        title: 'Disclaimer – Tomar Anubhav',
        desc: 'Editorial and literary disclaimer for Tomar Anubhav.',
      },
      '/copyright-policy': {
        title: 'Copyright Policy – Tomar Anubhav',
        desc: 'Copyright and original authorship policy for Tomar Anubhav.',
      },
      '/sitemap': {
        title: 'Sitemap – Tomar Anubhav',
        desc: 'Complete directory of all categories, pages, and published Shayari on Tomar Anubhav.',
      },
      '/admin': {
        title: 'Admin Dashboard & Moderation – Tomar Anubhav',
        desc: 'Editorial dashboard and content moderation system for Tomar Anubhav.',
      },
    };

    const meta = staticTitles[cleanPath] || {
      title: 'Page Not Found – Tomar Anubhav',
      desc: siteSettings.metaDescription,
    };
    applySeoMetadata({
      title: meta.title,
      description: meta.desc,
      path: cleanPath,
      settings: siteSettings,
    });
  }, [activePost, categories, cleanPath, isCategoryRoute, isSinglePost, siteSettings, slugSegment]);

  let content: React.ReactNode = <NotFoundPage />;

  if (cleanPath === '/') {
    content = <HomePage />;
  } else if (cleanPath === '/shayari') {
    content = <ArchivePage />;
  } else if (isCategoryRoute) {
    content = <ArchivePage key={slugSegment} categorySlug={slugSegment} />;
  } else if (isSinglePost) {
    content = <SingleShayariPage slug={singlePostSlug} />;
  } else if (cleanPath === '/search') {
    content = <SearchPage />;
  } else if (cleanPath === '/submit') {
    content = <SubmitShayariPage />;
  } else if (cleanPath === '/about') {
    content = <AboutPage />;
  } else if (cleanPath === '/contact') {
    content = <ContactPage />;
  } else if (cleanPath === '/privacy-policy') {
    content = <LegalPage type="privacy" />;
  } else if (cleanPath === '/terms-and-conditions') {
    content = <LegalPage type="terms" />;
  } else if (cleanPath === '/disclaimer') {
    content = <LegalPage type="disclaimer" />;
  } else if (cleanPath === '/copyright-policy') {
    content = <LegalPage type="copyright" />;
  } else if (cleanPath === '/sitemap') {
    content = <SitemapPage />;
  } else if (cleanPath === '/admin') {
    content = <AdminPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF8] dark:bg-[#120C1A] text-[#23192D] dark:text-[#F6EFFB] transition-colors duration-200">
      <Header />
      <main className="flex-1">
        <PageBackHomeBar />
        {content}
        {cleanPath !== '/' && <PageBackHomeBar />}
      </main>
      <Footer />
      <FloatingControls />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <RouterProvider>
          <AppRoutes />
        </RouterProvider>
      </AppProvider>
    </ErrorBoundary>
  );
}
