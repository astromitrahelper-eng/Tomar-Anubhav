import { Bookmark, Check, Copy, Heart } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Link } from '../lib/router';
import type { ShayariPost } from '../types';
import { ResilientImage } from './ResilientImage';

export function ShayariCard({
  post,
  featuredLayout = false,
}: {
  post: ShayariPost;
  featuredLayout?: boolean;
}) {
  const { bookmarks, likedIds, toggleBookmark, toggleLike, showToast } = useApp();
  const [copied, setCopied] = useState(false);

  const isBookmarked = bookmarks.includes(post.id);
  const isLiked = likedIds.includes(post.id);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${post.title}\n\n${post.content}\n\n— ${post.authorName} (Tomar Anubhav)`);
      setCopied(true);
      showToast('Shayari copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Could not access clipboard.');
    }
  };

  return (
    <article className="group bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <Link to={`/shayari/${post.slug}`} className="block">
        <ResilientImage
          src={post.featuredImage}
          alt={post.title}
          aspectClass={featuredLayout ? 'aspect-[16/10]' : 'aspect-[4/3]'}
          titleFallback={post.title}
        />
      </Link>

      <div className="p-5 sm:p-6 flex flex-col flex-1">
        {/* Zero-pill clean unboxed metadata */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#7D6B91] dark:text-[#B8A8CA] mb-2">
          <Link
            to={`/${post.categorySlug}`}
            className="text-[#9D3E6B] dark:text-[#F08AB2] font-medium hover:underline"
          >
            {post.categoryName}
          </Link>
          <span aria-hidden="true">·</span>
          <span>{post.language}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.publishedDate}>{post.publishedDate}</time>
        </div>

        <Link to={`/shayari/${post.slug}`} className="block mb-3">
          <h3 className="font-serif text-xl sm:text-[22px] font-semibold leading-snug text-[#23192D] dark:text-[#F6EFFB] group-hover:text-[#9D3E6B] dark:group-hover:text-[#F08AB2] transition-colors">
            {post.title}
          </h3>
        </Link>

        <p className="text-sm text-[#524066] dark:text-[#CBBCE0] leading-relaxed whitespace-pre-line line-clamp-3 mb-5 flex-1">
          {post.content}
        </p>

        <div className="pt-4 border-t border-[#F0E8F7] dark:border-[#322245] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#2E1547] dark:text-[#EFE4FA] truncate">
              {post.authorName}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => toggleLike(post)}
              aria-label="Like Shayari"
              className={`h-8 px-2.5 rounded-lg inline-flex items-center gap-1 text-xs font-medium transition-colors tabular-nums ${
                isLiked
                  ? 'text-[#C94B7C] dark:text-[#F08AB2] bg-[#FDF0F5] dark:bg-[#3A1E33]'
                  : 'text-[#6B5B80] dark:text-[#B8A8CA] hover:bg-[#F5F0FA] dark:hover:bg-[#322245]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
              <span>{post.likesCount + (isLiked && post.isSeed ? 1 : 0)}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy Shayari"
              title="Copy Shayari"
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#6B5B80] dark:text-[#B8A8CA] hover:bg-[#F5F0FA] dark:hover:bg-[#322245] transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => toggleBookmark(post.id)}
              aria-label={isBookmarked ? 'Remove Bookmark' : 'Bookmark Shayari'}
              title={isBookmarked ? 'Saved' : 'Save'}
              className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors ${
                isBookmarked
                  ? 'text-[#4A236E] dark:text-[#E5CCFA] bg-[#F5F0FA] dark:bg-[#322245]'
                  : 'text-[#6B5B80] dark:text-[#B8A8CA] hover:bg-[#F5F0FA] dark:hover:bg-[#322245]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
