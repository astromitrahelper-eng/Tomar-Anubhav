import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Check, Copy, Feather, Sparkles } from 'lucide-react';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { NewsletterSection } from '../components/NewsletterSection';
import { ResilientImage } from '../components/ResilientImage';
import { ShayariCard } from '../components/ShayariCard';
import { useApp } from '../context/AppContext';
import { Link } from '../lib/router';
import { GALLERY_IMAGES } from '../lib/seedData';

export function HomePage() {
  const {
    posts,
    categories,
    bookmarks,
    toggleBookmark,
    showToast,
    selectedLanguage,
    setSelectedLanguage,
  } = useApp();
  const [dailyCopied, setDailyCopied] = useState(false);

  const featuredPosts = useMemo(() => {
    const tagged = posts.filter((p) => p.isFeatured);
    return (tagged.length > 0 ? tagged : posts).slice(0, 4);
  }, [posts]);

  const visibleCategories = useMemo(() => {
    if (selectedLanguage === 'All') return categories;
    return categories.filter((c) => posts.some((p) => p.categorySlug === c.slug));
  }, [categories, posts, selectedLanguage]);

  const dailyFeeling = useMemo(
    () => posts.find((p) => p.isDailyFeeling) || posts[0],
    [posts]
  );

  const latestPosts = useMemo(
    () => [...posts].sort((a, b) => b.publishedDate.localeCompare(a.publishedDate)).slice(0, 6),
    [posts]
  );

  const popularPosts = useMemo(
    () =>
      [...posts]
        .sort((a, b) => b.likesCount + b.viewsCount - (a.likesCount + a.viewsCount))
        .slice(0, 6),
    [posts]
  );

  const handleCopyDaily = async () => {
    if (!dailyFeeling) return;
    try {
      await navigator.clipboard.writeText(
        `${dailyFeeling.title}\n\n${dailyFeeling.content}\n\n— ${dailyFeeling.authorName} (Tomar Anubhav)`
      );
      setDailyCopied(true);
      showToast('Daily Feeling copied to clipboard.');
      window.setTimeout(() => setDailyCopied(false), 2000);
    } catch {
      showToast('Clipboard access unavailable.');
    }
  };

  return (
    <div>
      {/* A. Hero Section */}
      <section className="relative overflow-hidden bg-[#1D0F2D]">
        <img
          src={GALLERY_IMAGES.hero}
          alt="Tomar Anubhav open poetry journal with feather quill and blush roses"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-70"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#1A0C29]/90 via-[#251238]/75 to-[#1A0C29]/45"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm tracking-widest uppercase text-[#F4B6D0] font-medium mb-3">
              Tomar Anubhav · Every Word Has a Feeling
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.15] text-balance mb-4">
              অনুভৱৰ পৃথিৱীলৈ স্বাগতম
            </h1>
            <p className="text-lg sm:text-xl text-[#EFE4FA] leading-relaxed mb-3">
              ইয়াত বিচাৰি পাবা তোমাৰ মনৰ কথাবোৰ।
            </p>
            <p className="text-sm text-[#D6C6E8] leading-relaxed mb-7 max-w-xl">
              প্ৰতিটো শব্দত লুকাই আছে একোটা অনুভৱ — curated Assamese, Hindi, and English Shayari, romantic poetry, and quiet reflections.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 mb-6">
              <Link
                to="/shayari"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C94B7C] hover:bg-[#B23E6B] text-white text-sm font-semibold whitespace-nowrap transition-colors"
              >
                <span>Explore Shayari</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/25 text-white text-sm font-medium whitespace-nowrap transition-colors"
              >
                <span>Read More</span>
              </Link>
            </div>

            {/* Quick Strict Language Selector */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-xs text-[#D6C6E8] mr-1">Language:</span>
              {(['All', 'Assamese', 'Hindi', 'English'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setSelectedLanguage(lang)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    selectedLanguage === lang
                      ? 'bg-[#C94B7C] text-white'
                      : 'bg-white/10 hover:bg-white/20 text-[#EFE4FA] border border-white/15'
                  }`}
                >
                  {lang === 'All' ? 'All Languages' : lang}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* F. Daily Feeling Featured Quote */}
      {dailyFeeling && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-10">
          <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-3xl p-7 sm:p-10 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#9D3E6B] dark:text-[#F08AB2]">
                <Sparkles className="w-4 h-4" />
                <span>Daily Feeling · আজিৰ অনুভৱ</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#7D6B91] dark:text-[#B8A8CA]">
                <span>{dailyFeeling.categoryName}</span>
                <span aria-hidden="true">·</span>
                <span>{dailyFeeling.language}</span>
              </div>
            </div>

            <blockquote className="font-serif text-xl sm:text-2xl lg:text-[26px] italic text-[#23192D] dark:text-[#F6EFFB] leading-relaxed whitespace-pre-line mb-6">
              {dailyFeeling.content}
            </blockquote>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#F0E8F7] dark:border-[#322245]">
              <p className="text-sm font-medium text-[#4A236E] dark:text-[#E5CCFA]">
                — {dailyFeeling.authorName}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyDaily}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F5F0FA] dark:bg-[#322245] text-[#4A236E] dark:text-[#EFE4FA] text-xs font-medium hover:bg-[#EAE0F5] transition-colors"
                >
                  {dailyCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{dailyCopied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleBookmark(dailyFeeling.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F5F0FA] dark:bg-[#322245] text-[#4A236E] dark:text-[#EFE4FA] text-xs font-medium hover:bg-[#EAE0F5] transition-colors"
                >
                  <Bookmark className={`w-3.5 h-3.5 ${bookmarks.includes(dailyFeeling.id) ? 'fill-current text-[#C94B7C]' : ''}`} />
                  <span>{bookmarks.includes(dailyFeeling.id) ? 'Saved' : 'Save'}</span>
                </button>
                <Link
                  to={`/shayari/${dailyFeeling.slug}`}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#4A236E] dark:bg-[#C94B7C] text-white text-xs font-semibold hover:opacity-95 transition-opacity"
                >
                  <span>Read Verse</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Active Language Notice */}
      {selectedLanguage !== 'All' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#F6F0FA] dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D]">
            <p className="text-xs sm:text-sm text-[#4A236E] dark:text-[#EFE4FA]">
              Showing <span className="font-semibold">{selectedLanguage}</span> Shayari &amp; Poetry only ({posts.length} {posts.length === 1 ? 'verse' : 'verses'}).
            </p>
            <button
              type="button"
              onClick={() => setSelectedLanguage('All')}
              className="text-xs font-semibold text-[#C94B7C] dark:text-[#F08AB2] hover:underline"
            >
              Show All Languages
            </button>
          </div>
        </div>
      )}

      {/* B. Featured Shayari */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] font-medium mb-1">
              Editor&apos;s Selection
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
              Featured {selectedLanguage !== 'All' ? selectedLanguage : ''} Shayari &amp; Poetry
            </h2>
          </div>
          <Link
            to="/shayari"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A236E] dark:text-[#E5CCFA] hover:text-[#C94B7C] transition-colors"
          >
            <span>View All Collections</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredPosts.map((post) => (
            <ShayariCard key={post.id} post={post} featuredLayout />
          ))}
        </div>
      </section>

      {/* C. Popular Categories */}
      <section className="bg-[#F6F0FA]/70 dark:bg-[#170F22] border-y border-[#E7DCF2] dark:border-[#2F2042] py-16 my-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] font-medium mb-1">
                Browse by Emotion &amp; Language
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
                Popular Categories
              </h2>
            </div>
            <Link
              to="/sitemap"
              className="text-sm font-medium text-[#4A236E] dark:text-[#E5CCFA] hover:text-[#C94B7C] transition-colors"
            >
              Browse Full Index
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {visibleCategories.map((cat) => {
              const count = posts.filter((p) => p.categorySlug === cat.slug).length;
              return (
                <Link
                  key={cat.slug}
                  to={`/${cat.slug}`}
                  className="group bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <ResilientImage
                    src={cat.featuredImage}
                    alt={cat.name}
                    aspectClass="aspect-[16/10]"
                    titleFallback={cat.name}
                  />
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="font-serif text-xl font-semibold text-[#23192D] dark:text-[#F6EFFB] group-hover:text-[#9D3E6B] dark:group-hover:text-[#F08AB2] transition-colors">
                          {cat.name}
                        </h3>
                        <span className="text-xs text-[#7D6B91] dark:text-[#B8A8CA] tabular-nums shrink-0">
                          {count} {count === 1 ? 'verse' : 'verses'}
                        </span>
                      </div>
                      <p className="text-xs text-[#9D3E6B] dark:text-[#F08AB2] mb-2">
                        {cat.assameseName}
                      </p>
                      <p className="text-xs text-[#5B4B6E] dark:text-[#B8A8CA] line-clamp-2 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <AdSenseSlot slotId="home-mid" />

      {/* D. Latest Posts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] font-medium mb-1">
              Freshly Penned
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
              Latest Posts
            </h2>
          </div>
          <Link
            to="/shayari?sort=latest"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A236E] dark:text-[#E5CCFA] hover:text-[#C94B7C]"
          >
            <span>Explore Latest</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {latestPosts.map((post) => (
            <ShayariCard key={post.id} post={post} />
          ))}
        </div>
      </section>

      {/* E. Most Popular */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] font-medium mb-1">
              Reader Favorites
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
              Most Popular Shayari
            </h2>
          </div>
          <Link
            to="/shayari?sort=popular"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A236E] dark:text-[#E5CCFA] hover:text-[#C94B7C]"
          >
            <span>See Trending</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {popularPosts.map((post) => (
            <ShayariCard key={post.id} post={post} />
          ))}
        </div>
      </section>

      {/* Community Invite Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] font-medium mb-2">
              Share Your Voice
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-2">
              Have an Original Shayari or Poem in Your Heart?
            </h2>
            <p className="text-sm text-[#524066] dark:text-[#CBBCE0] leading-relaxed">
              Submit your Assamese, Hindi, or English verses to our moderated literary collection. Every submission is reviewed with care by our editors before publication.
            </p>
          </div>
          <Link
            to="/submit"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#4A236E] hover:bg-[#3A1A57] dark:bg-[#C94B7C] dark:hover:bg-[#B03D6A] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <Feather className="w-4 h-4" />
            <span>Submit Your Shayari</span>
          </Link>
        </div>
      </section>

      {/* G. Newsletter */}
      <NewsletterSection source="homepage" />
    </div>
  );
}
