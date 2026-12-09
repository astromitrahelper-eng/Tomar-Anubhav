import { useMemo, useState } from 'react';
import { Bookmark, Search } from 'lucide-react';
import { ShayariCard } from '../components/ShayariCard';
import { useApp } from '../context/AppContext';
import { useRouter } from '../lib/router';

export function SearchPage() {
  const { posts, categories, bookmarks, selectedLanguage, setSelectedLanguage } = useApp();
  const { search } = useRouter();
  const params = new URLSearchParams(search);

  const [queryText, setQueryText] = useState(params.get('q') || '');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');
  const [savedOnly, setSavedOnly] = useState(params.get('saved') === '1');

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    let list = [...posts];

    if (savedOnly) {
      list = list.filter((p) => bookmarks.includes(p.id));
    }
    if (categoryFilter !== 'all') {
      list = list.filter((p) => p.categorySlug === categoryFilter);
    }
    if (q) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.authorName.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.language.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'popular') {
      list.sort((a, b) => b.likesCount + b.viewsCount - (a.likesCount + a.viewsCount));
    } else {
      list.sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
    }

    return list;
  }, [bookmarks, categoryFilter, posts, queryText, savedOnly, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-3xl mb-10">
        <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] font-medium mb-2">
          Search &amp; Saved Verses
        </p>
        <h1 className="font-serif text-4xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-5">
          {savedOnly ? 'Your Bookmarked Shayari' : 'Search Tomar Anubhav'}
        </h1>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#7D6B91] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search by keyword, emotion, poet, Assamese, Hindi, or English..."
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB] focus:outline-none focus:border-[#4A236E]"
            />
          </div>

          <button
            type="button"
            onClick={() => setSavedOnly((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              savedOnly
                ? 'bg-[#4A236E] dark:bg-[#C94B7C] text-white'
                : 'bg-[#F5F0FA] dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] text-[#4A236E] dark:text-[#EFE4FA]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${savedOnly ? 'fill-current' : ''}`} />
            <span>Saved Only ({bookmarks.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-4">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="px-3.5 py-2 rounded-lg bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] text-xs font-medium text-[#2E1547] dark:text-[#F6EFFB]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'latest' | 'popular')}
            aria-label="Sort results"
            className="px-3.5 py-2 rounded-lg bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] text-xs font-medium text-[#2E1547] dark:text-[#F6EFFB]"
          >
            <option value="latest">Sort: Latest First</option>
            <option value="popular">Sort: Most Popular</option>
          </select>

          <span className="text-xs text-[#7D6B91] dark:text-[#B8A8CA] tabular-nums">
            {results.length} {results.length === 1 ? 'result' : 'results'}
          </span>

          {selectedLanguage !== 'All' && (
            <span className="text-xs text-[#9D3E6B] dark:text-[#F08AB2]">
              ({selectedLanguage} only ·{' '}
              <button
                type="button"
                onClick={() => setSelectedLanguage('All')}
                className="underline font-medium"
              >
                Show All
              </button>
              )
            </span>
          )}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-12 text-center">
          <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-2">
            {savedOnly ? 'No bookmarked verses yet' : 'No matching Shayari found'}
          </h2>
          <p className="text-sm text-[#5B4B6E] dark:text-[#B8A8CA] mb-5">
            {savedOnly
              ? 'Tap the bookmark icon on any Shayari card to save it here for quiet reading.'
              : 'Try searching a broader word such as love, rain, Assamese, or moonlight.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQueryText('');
              setCategoryFilter('all');
              setSavedOnly(false);
            }}
            className="px-5 py-2.5 rounded-xl bg-[#4A236E] dark:bg-[#C94B7C] text-white text-xs font-semibold"
          >
            Show All Shayari
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((post) => (
            <ShayariCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
