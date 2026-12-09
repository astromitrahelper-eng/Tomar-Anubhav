import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, Feather, Send, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  fetchUserOwnPosts,
  savePostDocument,
  slugifyText,
} from '../lib/firestoreService';
import { GALLERY_IMAGES } from '../lib/seedData';
import type { ContentType, LanguageType, ShayariPost } from '../types';

export function SubmitShayariPage() {
  const { user, categories, loginWithGoogle, showToast } = useApp();
  const [myPosts, setMyPosts] = useState<ShayariPost[]>([]);
  const [loadingMine, setLoadingMine] = useState(false);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug || 'love-shayari');
  const [contentType, setContentType] = useState<ContentType>('shayari');
  const [language, setLanguage] = useState<LanguageType>('Assamese');
  const [authorName, setAuthorName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadMine = useCallback(async () => {
    if (!user) return;
    setLoadingMine(true);
    try {
      const list = await fetchUserOwnPosts(user.uid);
      setMyPosts(list);
    } catch {
      // Ignore initial empty state
    } finally {
      setLoadingMine(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setAuthorName((prev) => prev || user.displayName || '');
      loadMine();
    }
  }, [loadMine, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await loginWithGoogle();
      return;
    }

    const chosenCat = categories.find((c) => c.slug === categorySlug) || categories[0];
    setSubmitting(true);
    try {
      await savePostDocument({
        isNew: true,
        data: {
          slug: `${slugifyText(title)}-${Date.now().toString(36)}`,
          title: title.trim(),
          content: content.trim(),
          excerpt: content.trim().slice(0, 160),
          categorySlug: chosenCat.slug,
          categoryName: chosenCat.name,
          contentType,
          language,
          authorName: authorName.trim() || user.displayName || 'Guest Poet',
          authorId: user.uid,
          authorUid: user.uid,
          featuredImage: chosenCat.featuredImage || GALLERY_IMAGES.love,
          status: 'pending',
          moderationNote: '',
          moderatedBy: '',
          isFeatured: false,
          isDailyFeeling: false,
          likesCount: 0,
          viewsCount: 0,
          metaTitle: `${title.trim()} | Tomar Anubhav`.slice(0, 120),
          metaDescription: content.trim().slice(0, 160),
          publishedDate: new Date().toISOString().slice(0, 10),
        },
      });
      setTitle('');
      setContent('');
      showToast('Submitted to the Content Moderation Queue for review.');
      await loadMine();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to submit right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] font-medium mb-2">
          Community Writers &amp; Moderation
        </p>
        <h1 className="font-serif text-4xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-2">
          Submit Your Original Shayari
        </h1>
        <p className="text-sm text-[#524066] dark:text-[#CBBCE0] max-w-2xl leading-relaxed">
          Share your original Assamese, Hindi, or English verses. All submissions enter our moderation queue where editors review originality and quality before publishing.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6 sm:p-8">
          {!user ? (
            <div className="py-10 text-center space-y-4">
              <Feather className="w-9 h-9 text-[#9D3E6B] dark:text-[#F08AB2] mx-auto" />
              <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
                Sign In to Submit Verses
              </h2>
              <p className="text-sm text-[#524066] dark:text-[#CBBCE0] max-w-md mx-auto">
                Verify your identity with Google so we can credit your pen name and show live moderation status updates.
              </p>
              <button
                type="button"
                onClick={loginWithGoogle}
                className="px-6 py-3 rounded-xl bg-[#4A236E] dark:bg-[#C94B7C] text-white text-sm font-semibold"
              >
                Continue with Google
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={180}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give your Shayari or poem a memorable title"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1.5">
                    Category
                  </label>
                  <select
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1.5">
                    Format
                  </label>
                  <select
                    value={contentType}
                    onChange={(e) => setContentType(e.target.value as ContentType)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                  >
                    <option value="shayari">Shayari</option>
                    <option value="poetry">Poetry</option>
                    <option value="quotes">Quote</option>
                    <option value="wishes">Wish</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1.5">
                    Language
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as LanguageType)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                  >
                    <option value="Assamese">Assamese</option>
                    <option value="Hindi">Hindi</option>
                    <option value="English">English</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1.5">
                  Pen Name / Author Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1.5">
                  Your Verse (original work only)
                </label>
                <textarea
                  required
                  minLength={8}
                  maxLength={5000}
                  rows={6}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your heartfelt Shayari or poem here..."
                  className="w-full px-4 py-3 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB] leading-relaxed"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#4A236E] hover:bg-[#3A1A57] dark:bg-[#C94B7C] dark:hover:bg-[#B03D6A] text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Submitting...' : 'Submit for Moderation'}</span>
              </button>
            </form>
          )}
        </div>

        {/* Submission Status Tracker */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6">
            <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-1">
              Your Moderation Tracker
            </h2>
            <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA] mb-4">
              Track editorial approval status for your submitted works.
            </p>

            {!user ? (
              <p className="text-xs text-[#6B5B80] dark:text-[#B8A8CA]">
                Sign in to view your submission queue.
              </p>
            ) : loadingMine ? (
              <p className="text-xs text-[#6B5B80] dark:text-[#B8A8CA]">Loading your submissions...</p>
            ) : myPosts.length === 0 ? (
              <p className="text-xs text-[#6B5B80] dark:text-[#B8A8CA]">
                You haven&apos;t submitted any Shayari yet.
              </p>
            ) : (
              <div className="space-y-3">
                {myPosts.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#322245]"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="font-serif text-base font-semibold text-[#23192D] dark:text-[#F6EFFB] line-clamp-1">
                        {item.title}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-medium shrink-0">
                        {item.status === 'published' && (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700 dark:text-emerald-400">Published</span>
                          </>
                        )}
                        {item.status === 'pending' && (
                          <>
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <span className="text-amber-700 dark:text-amber-400">Pending</span>
                          </>
                        )}
                        {(item.status === 'rejected' || item.status === 'flagged') && (
                          <>
                            <XCircle className="w-3.5 h-3.5 text-rose-600" />
                            <span className="text-rose-700 dark:text-rose-400 capitalize">
                              {item.status}
                            </span>
                          </>
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA]">
                      {item.categoryName} · {item.language}
                    </p>
                    {item.moderationNote && (
                      <p className="text-xs text-[#9D3E6B] dark:text-[#F08AB2] mt-2">
                        Moderator note: {item.moderationNote}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
