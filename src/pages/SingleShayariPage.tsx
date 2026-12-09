import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Download,
  Flag,
  Heart,
  Home,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { ResilientImage } from '../components/ResilientImage';
import { ShareBar } from '../components/ShareBar';
import { ShayariCard } from '../components/ShayariCard';
import { useApp } from '../context/AppContext';
import { submitModerationReport } from '../lib/firestoreService';
import { Link } from '../lib/router';
import { downloadShayariCardPng } from '../lib/verseCardExporter';
import type { ReportReason } from '../types';

const FONT_SCALE_CLASSES = [
  'text-xl sm:text-2xl leading-[1.85]',
  'text-2xl sm:text-3xl leading-[1.85]',
  'text-3xl sm:text-4xl leading-[1.75]',
];

export function SingleShayariPage({ slug }: { slug: string }) {
  const {
    allPosts,
    posts,
    authors,
    bookmarks,
    likedIds,
    toggleBookmark,
    toggleLike,
    user,
    loginWithGoogle,
    showToast,
  } = useApp();

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>('offensive');
  const [reportDetails, setReportDetails] = useState('');
  const [reporting, setReporting] = useState(false);
  const [fontScale, setFontScale] = useState<number>(1);
  const [speaking, setSpeaking] = useState(false);

  // Direct slug lookup uses full catalog so shared URLs always resolve
  const post = useMemo(() => allPosts.find((p) => p.slug === slug) || null, [allPosts, slug]);
  const postIndex = useMemo(() => posts.findIndex((p) => p.slug === slug), [posts, slug]);

  const authorProfile = useMemo(
    () => (post ? authors.find((a) => a.id === post.authorId || a.name === post.authorName) : null),
    [authors, post]
  );

  const prevPost = postIndex > 0 ? posts[postIndex - 1] : null;
  const nextPost = postIndex >= 0 && postIndex < posts.length - 1 ? posts[postIndex + 1] : null;

  const relatedPosts = useMemo(() => {
    if (!post) return [];
    const pool = posts.length > 1 ? posts : allPosts;
    const sameCategory = pool.filter((p) => p.id !== post.id && p.categorySlug === post.categorySlug);
    const others = pool.filter((p) => p.id !== post.id && p.categorySlug !== post.categorySlug);
    return [...sameCategory, ...others].slice(0, 3);
  }, [allPosts, post, posts]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setSpeaking(false);
    };
  }, [slug]);

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-4xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-3">
          This verse could not be found
        </h1>
        <p className="text-sm text-[#5B4B6E] dark:text-[#B8A8CA] mb-8">
          It may have been moved or is awaiting editorial review.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            to="/"
            className="px-5 py-2.5 rounded-xl bg-[#4A236E] dark:bg-[#C94B7C] text-white text-sm font-semibold"
          >
            Back to Home
          </Link>
          <Link
            to="/shayari"
            className="px-5 py-2.5 rounded-xl bg-[#F5F0FA] dark:bg-[#241933] text-[#4A236E] dark:text-[#EFE4FA] text-sm font-medium"
          >
            Browse All Shayari
          </Link>
        </div>
      </div>
    );
  }

  const isBookmarked = bookmarks.includes(post.id);
  const isLiked = likedIds.includes(post.id);

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showToast('Voice playback is not supported in this browser.');
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${post.title}. ${post.content}`);
    utterance.lang =
      post.language === 'Assamese'
        ? 'bn-IN'
        : post.language === 'Hindi'
          ? 'hi-IN'
          : 'en-US';
    utterance.rate = 0.9;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleDownloadCard = () => {
    const ok = downloadShayariCardPng(post);
    if (ok) {
      showToast('Shayari image card downloaded.');
    } else {
      showToast('Unable to generate image card.');
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await loginWithGoogle();
      return;
    }
    if (post.isSeed) {
      showToast('Editorial starter verse feedback noted.');
      setReportOpen(false);
      setReportDetails('');
      return;
    }
    setReporting(true);
    try {
      await submitModerationReport({
        postId: post.id,
        postTitle: post.title,
        reporterUid: user.uid,
        reason: reportReason,
        details: reportDetails,
      });
      showToast('Report submitted to our moderation team. Thank you.');
      setReportOpen(false);
      setReportDetails('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to submit report right now.');
    } finally {
      setReporting(false);
    }
  };

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Breadcrumb & Back to Home */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#7D6B91] dark:text-[#B8A8CA]">
          <Link to="/" className="hover:text-[#4A236E] dark:hover:text-white">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={`/${post.categorySlug}`} className="text-[#9D3E6B] dark:text-[#F08AB2] hover:underline">
            {post.categoryName}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate max-w-[240px]">{post.title}</span>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A236E] dark:text-[#E5CCFA] hover:text-[#C94B7C]"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>
      </div>

      {/* Main Article Header & Featured Image */}
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#7D6B91] dark:text-[#B8A8CA] mb-3">
          <Link to={`/${post.categorySlug}`} className="text-[#9D3E6B] dark:text-[#F08AB2] font-medium">
            {post.categoryName}
          </Link>
          <span aria-hidden="true">·</span>
          <span>{post.language}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.publishedDate}>{post.publishedDate}</time>
          <span aria-hidden="true">·</span>
          <span>By {post.authorName}</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#23192D] dark:text-[#F6EFFB] leading-tight text-balance mb-6">
          {post.title}
        </h1>

        <div className="rounded-3xl overflow-hidden border border-[#E7DCF2] dark:border-[#38284D]">
          <ResilientImage
            src={post.featuredImage}
            alt={post.title}
            aspectClass="aspect-[16/9]"
            titleFallback={post.title}
          />
        </div>
      </header>

      {/* Shayari Reading Sanctuary Card */}
      <section className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-3xl p-7 sm:p-12 mb-8">
        {/* Reading Comfort & Studio Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-8 border-b border-[#F0E8F7] dark:border-[#322245]">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-[#7D6B91] dark:text-[#B8A8CA] mr-1">Text Size:</span>
            <button
              type="button"
              onClick={() => setFontScale((prev) => Math.max(0, prev - 1))}
              disabled={fontScale === 0}
              aria-label="Decrease verse text size"
              className="px-2.5 py-1.5 rounded-lg bg-[#F5F0FA] dark:bg-[#2B1D3E] text-xs font-semibold text-[#4A236E] dark:text-[#EFE4FA] disabled:opacity-40"
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => setFontScale((prev) => Math.min(2, prev + 1))}
              disabled={fontScale === 2}
              aria-label="Increase verse text size"
              className="px-2.5 py-1.5 rounded-lg bg-[#F5F0FA] dark:bg-[#2B1D3E] text-xs font-semibold text-[#4A236E] dark:text-[#EFE4FA] disabled:opacity-40"
            >
              A+
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSpeech}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                speaking
                  ? 'bg-[#C94B7C] text-white'
                  : 'bg-[#F5F0FA] dark:bg-[#2B1D3E] text-[#4A236E] dark:text-[#EFE4FA] hover:bg-[#EAE0F5] dark:hover:bg-[#38284D]'
              }`}
            >
              {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{speaking ? 'Stop Audio' : 'Listen'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCard}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F5F0FA] dark:bg-[#2B1D3E] text-[#4A236E] dark:text-[#EFE4FA] hover:bg-[#EAE0F5] dark:hover:bg-[#38284D] text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Card</span>
            </button>
          </div>
        </div>

        <div className="max-w-2xl mx-auto text-center">
          <p className={`font-serif ${FONT_SCALE_CLASSES[fontScale]} text-[#23192D] dark:text-[#F6EFFB] whitespace-pre-line mb-8 transition-all`}>
            {post.content}
          </p>

          <p className="text-sm font-medium text-[#9D3E6B] dark:text-[#F08AB2] mb-8">
            — {post.authorName}
          </p>

          <div className="pt-6 border-t border-[#F0E8F7] dark:border-[#322245] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => toggleLike(post)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                  isLiked
                    ? 'bg-[#FDF0F5] dark:bg-[#3A1E33] text-[#C94B7C] dark:text-[#F08AB2]'
                    : 'bg-[#F5F0FA] dark:bg-[#2B1D3E] text-[#4A236E] dark:text-[#EFE4FA]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                <span>{post.likesCount + (isLiked && post.isSeed ? 1 : 0)} Likes</span>
              </button>

              <button
                type="button"
                onClick={() => toggleBookmark(post.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isBookmarked
                    ? 'bg-[#4A236E] text-white dark:bg-[#C94B7C]'
                    : 'bg-[#F5F0FA] dark:bg-[#2B1D3E] text-[#4A236E] dark:text-[#EFE4FA]'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                <span>{isBookmarked ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs text-[#7D6B91] dark:text-[#B8A8CA] hover:text-[#C94B7C] transition-colors"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Report Content</span>
            </button>
          </div>
        </div>
      </section>

      {/* Share Controls */}
      <section className="bg-[#F6F0FA] dark:bg-[#170F22] border border-[#E7DCF2] dark:border-[#322245] rounded-2xl p-6 mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
            Share This Feeling
          </h2>
          <p className="text-xs text-[#5B4B6E] dark:text-[#B8A8CA]">
            Send this verse to someone whose heart needs it today.
          </p>
        </div>
        <ShareBar title={post.title} content={post.content} author={post.authorName} />
      </section>

      {/* Author Bio Box */}
      {authorProfile && (
        <section className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6 mb-10">
          <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] mb-1">
            About the Writer
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <h3 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
              {authorProfile.name} <span className="text-base font-normal text-[#7D6B91]">({authorProfile.penName})</span>
            </h3>
            <span className="text-xs text-[#7D6B91] dark:text-[#B8A8CA]">
              {authorProfile.languageSpecialty}
            </span>
          </div>
          <p className="text-sm text-[#524066] dark:text-[#CBBCE0] leading-relaxed">
            {authorProfile.bio}
          </p>
        </section>
      )}

      <AdSenseSlot slotId="post-detail" />

      {/* Previous & Next Navigation */}
      <nav
        aria-label="Post navigation"
        className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-8 border-y border-[#E7DCF2] dark:border-[#322245] mb-12"
      >
        <div>
          {prevPost && (
            <Link
              to={`/shayari/${prevPost.slug}`}
              className="group block p-4 rounded-xl bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] hover:border-[#C94B7C] transition-colors"
            >
              <span className="inline-flex items-center gap-1 text-xs text-[#7D6B91] dark:text-[#B8A8CA] mb-1">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous Verse</span>
              </span>
              <p className="font-serif text-lg font-semibold text-[#23192D] dark:text-[#F6EFFB] group-hover:text-[#9D3E6B] line-clamp-1">
                {prevPost.title}
              </p>
            </Link>
          )}
        </div>

        <div className="sm:text-right">
          {nextPost && (
            <Link
              to={`/shayari/${nextPost.slug}`}
              className="group block p-4 rounded-xl bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] hover:border-[#C94B7C] transition-colors"
            >
              <span className="inline-flex items-center gap-1 text-xs text-[#7D6B91] dark:text-[#B8A8CA] mb-1">
                <span>Next Verse</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <p className="font-serif text-lg font-semibold text-[#23192D] dark:text-[#F6EFFB] group-hover:text-[#9D3E6B] line-clamp-1">
                {nextPost.title}
              </p>
            </Link>
          )}
        </div>
      </nav>

      {/* Related Shayari */}
      <section>
        <h2 className="font-serif text-3xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-6">
          Related Shayari &amp; Poetry
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {relatedPosts.map((rel) => (
            <ShayariCard key={rel.id} post={rel} />
          ))}
        </div>
      </section>

      {/* Moderation Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
                Report for Moderation
              </h3>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#7D6B91] hover:bg-[#F5F0FA] dark:hover:bg-[#322245]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!user ? (
              <div className="space-y-4">
                <p className="text-sm text-[#524066] dark:text-[#CBBCE0]">
                  Please sign in with Google so our moderation team can verify and track your report.
                </p>
                <button
                  type="button"
                  onClick={loginWithGoogle}
                  className="w-full py-2.5 rounded-xl bg-[#4A236E] dark:bg-[#C94B7C] text-white text-sm font-semibold"
                >
                  Sign In with Google
                </button>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1.5">
                    Reason
                  </label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value as ReportReason)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
                  >
                    <option value="copyright">Copyright / Plagiarism concern</option>
                    <option value="offensive">Inappropriate or offensive language</option>
                    <option value="spam">Spam or promotional content</option>
                    <option value="misplaced_category">Wrong category</option>
                    <option value="other">Other concern</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1.5">
                    Details (minimum 4 characters)
                  </label>
                  <textarea
                    required
                    minLength={4}
                    maxLength={500}
                    rows={3}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Briefly describe the issue for our moderators..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="px-4 py-2 rounded-lg text-xs font-medium text-[#524066] dark:text-[#CBBCE0]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={reporting}
                    className="px-4 py-2 rounded-lg bg-[#4A236E] dark:bg-[#C94B7C] text-white text-xs font-semibold disabled:opacity-60"
                  >
                    {reporting ? 'Submitting...' : 'Submit Report'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
