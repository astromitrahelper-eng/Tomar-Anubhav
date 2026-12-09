import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { NewsletterSection } from '../components/NewsletterSection';
import { ResilientImage } from '../components/ResilientImage';
import { ShayariCard } from '../components/ShayariCard';
import { useApp } from '../context/AppContext';
import { Link, useRouter } from '../lib/router';
import { GALLERY_IMAGES } from '../lib/seedData';

export function ArchivePage({ categorySlug }: { categorySlug?: string }) {
  const { posts, categories, selectedLanguage, setSelectedLanguage } = useApp();
  const { search } = useRouter();
  const params = new URLSearchParams(search);

  const initialSort = params.get('sort') === 'popular' ? 'popular' : 'latest';
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>(initialSort);
  const [selectedCategory, setSelectedCategory] = useState<string>(categorySlug || 'all');
  const [visibleCount, setVisibleCount] = useState(9);

  const activeSlug = categorySlug || selectedCategory;
  const activeCategory = categories.find((c) => c.slug === activeSlug);

  const filteredPosts = useMemo(() => {
    let list = [...posts];
    if (activeSlug && activeSlug !== 'all') {
      list = list.filter((p) => p.categorySlug === activeSlug);
    }
    if (sortBy === 'popular') {
      list.sort((a, b) => b.likesCount + b.viewsCount - (a.likesCount + a.viewsCount));
    } else {
      list.sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
    }
    return list;
  }, [activeSlug, posts, sortBy]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredPosts.length;

  return (
    <div>
      {/* Category / Archive Hero */}
      <section className="bg-[#F6F0FA] dark:bg-[#170F22] border-b border-[#E7DCF2] dark:border-[#2F2042]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2 text-xs text-[#7D6B91] dark:text-[#B8A8CA] mb-3">
              <Link to="/" className="hover:text-[#4A236E] dark:hover:text-white">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#9D3E6B] dark:text-[#F08AB2] font-medium">
                {activeCategory ? activeCategory.name : 'All Shayari & Poetry'}
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-2 text-balance">
              {activeCategory ? activeCategory.name : 'All Shayari & Poetry'}
            </h1>
            {activeCategory?.assameseName && (
              <p className="text-base text-[#9D3E6B] dark:text-[#F08AB2] mb-3">
                {activeCategory.assameseName}
              </p>
            )}
            <p className="text-sm sm:text-base text-[#524066] dark:text-[#CBBCE0] leading-relaxed max-w-2xl">
              {activeCategory
                ? activeCategory.description
                : 'Explore every published Assamese, Hindi, and English Shayari, poem, emotional quote, and celebratory wish curated on Tomar Anubhav.'}
            </p>
            {selectedLanguage !== 'All' && (
              <p className="mt-3 text-xs font-semibold text-[#9D3E6B] dark:text-[#F08AB2]">
                Strict language filter active: {selectedLanguage} only ({filteredPosts.length}{' '}
                {filteredPosts.length === 1 ? 'verse' : 'verses'})
              </p>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-[#E7DCF2] dark:border-[#38284D]">
              <ResilientImage
                src={activeCategory?.featuredImage || GALLERY_IMAGES.hero}
                alt={activeCategory?.name || 'All Shayari Collection'}
                aspectClass="aspect-[16/9]"
                titleFallback={activeCategory?.name || 'Tomar Anubhav'}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Sorting Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E7DCF2] dark:border-[#322245]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7D6B91] dark:text-[#B8A8CA] mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Language:</span>
            </span>
            {(['All', 'Assamese', 'Hindi', 'English'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  setSelectedLanguage(lang);
                  setVisibleCount(9);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedLanguage === lang
                    ? 'bg-[#4A236E] dark:bg-[#C94B7C] text-white'
                    : 'bg-[#F5F0FA] dark:bg-[#241933] text-[#4A236E] dark:text-[#CBBCE0] hover:bg-[#EAE0F5] dark:hover:bg-[#322245]'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!categorySlug && (
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setVisibleCount(9);
                }}
                aria-label="Filter by category"
                className="px-3.5 py-2 rounded-lg bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] text-xs font-medium text-[#2E1547] dark:text-[#F6EFFB] focus:outline-none"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => {
                  const countInLang = posts.filter((p) => p.categorySlug === c.slug).length;
                  if (selectedLanguage !== 'All' && countInLang === 0) return null;
                  return (
                    <option key={c.slug} value={c.slug}>
                      {c.name} ({countInLang})
                    </option>
                  );
                })}
              </select>
            )}

            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F5F0FA] dark:bg-[#241933]">
              <button
                type="button"
                onClick={() => setSortBy('latest')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  sortBy === 'latest'
                    ? 'bg-white dark:bg-[#38284D] text-[#2E1547] dark:text-white shadow-xs'
                    : 'text-[#6B5B80] dark:text-[#B8A8CA]'
                }`}
              >
                Latest
              </button>
              <button
                type="button"
                onClick={() => setSortBy('popular')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  sortBy === 'popular'
                    ? 'bg-white dark:bg-[#38284D] text-[#2E1547] dark:text-white shadow-xs'
                    : 'text-[#6B5B80] dark:text-[#B8A8CA]'
                }`}
              >
                Popular
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Posts Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {visiblePosts.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl">
            <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-2">
              No {selectedLanguage !== 'All' ? selectedLanguage : ''} verses in this category yet
            </h2>
            <p className="text-sm text-[#6B5B80] dark:text-[#B8A8CA] mb-5">
              Switch back to All Languages or explore another category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedLanguage('All');
                setSelectedCategory('all');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#4A236E] dark:bg-[#C94B7C] text-white text-xs font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visiblePosts.map((post) => (
                <ShayariCard key={post.id} post={post} />
              ))}
            </div>

            {hasMore && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 6)}
                  className="px-6 py-3 rounded-xl bg-[#F5F0FA] dark:bg-[#2B1D3E] hover:bg-[#EAE0F5] dark:hover:bg-[#38284D] text-[#4A236E] dark:text-[#F6EFFB] text-sm font-semibold transition-colors"
                >
                  Load More Shayari
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <AdSenseSlot slotId="archive-bottom" />
      <NewsletterSection source="category-page" />
    </div>
  );
}
