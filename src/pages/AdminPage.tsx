import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Database,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Feather,
  Flag,
  FolderOpen,
  Globe,
  LogOut,
  Mail,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useApp } from '../context/AppContext';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/firebase';
import {
  deleteAuthorAdmin,
  deleteCategoryAdmin,
  deletePostDocument,
  fetchAllPostsAdmin,
  fetchContactMessagesAdmin,
  fetchModerationReportsAdmin,
  fetchSubscribersAdmin,
  generateShayariWithAI,
  moderatePostStatus,
  purgeRemovedAuthorDocs,
  resolveModerationReport,
  saveAuthorAdmin,
  saveCategoryAdmin,
  savePostDocument,
  saveSiteSettingsAdmin,
  seedStarterCatalogToFirestore,
  slugifyText,
  togglePostFlagsAdmin,
  updateContactMessageStatus,
  uploadFeaturedImageFile,
} from '../lib/firestoreService';
import { GALLERY_IMAGES } from '../lib/seedData';
import type {
  Author,
  Category,
  ContactMessage,
  ContentType,
  LanguageType,
  ModerationReport,
  PostStatus,
  ShayariPost,
  SiteSettings,
  Subscriber,
} from '../types';

type AdminTab =
  | 'overview'
  | 'moderation'
  | 'posts'
  | 'categories'
  | 'authors'
  | 'seo'
  | 'audience';

export function AdminPage() {
  const {
    user,
    authReady,
    isAdmin,
    loginWithGoogle,
    logout,
    categories: publicCategories,
    authors: publicAuthors,
    siteSettings,
    refreshPublicContent,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);

  const [adminPosts, setAdminPosts] = useState<ShayariPost[]>([]);
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  // Moderation UI state
  const [modFilter, setModFilter] = useState<'pending' | 'flagged' | 'rejected' | 'reports' | 'published'>('pending');
  const [modNotes, setModNotes] = useState<Record<string, string>>({});

  // Post Editor state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postTitle, setPostTitle] = useState('');
  const [postSlug, setPostSlug] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postCategorySlug, setPostCategorySlug] = useState(publicCategories[0]?.slug || 'love-shayari');
  const [postType, setPostType] = useState<ContentType>('shayari');
  const [postLang, setPostLang] = useState<LanguageType>('Assamese');
  const [postAuthorId, setPostAuthorId] = useState(publicAuthors[0]?.id || 'ananya-baruah');
  const [postAuthorName, setPostAuthorName] = useState(publicAuthors[0]?.name || 'Ananya Baruah');
  const [postImage, setPostImage] = useState<string>(GALLERY_IMAGES.love);
  const [postStatus, setPostStatus] = useState<PostStatus>('published');
  const [postFeatured, setPostFeatured] = useState(false);
  const [postDaily, setPostDaily] = useState(false);
  const [postMetaTitle, setPostMetaTitle] = useState('');
  const [postMetaDesc, setPostMetaDesc] = useState('');
  const [postDate, setPostDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingPost, setSavingPost] = useState(false);

  // Admin email privacy toggle (hidden by default)
  const [showAdminEmail, setShowAdminEmail] = useState(false);

  // AI Shayari Generator state
  const [aiCategorySlug, setAiCategorySlug] = useState(publicCategories[0]?.slug || 'love-shayari');
  const [aiFormat, setAiFormat] = useState<ContentType>('shayari');
  const [aiLanguage, setAiLanguage] = useState<LanguageType>('Assamese');
  const [aiAuthorName, setAiAuthorName] = useState(publicAuthors[0]?.name || 'Ananya Baruah');
  const [aiTopic, setAiTopic] = useState('');
  const [generatingAi, setGeneratingAi] = useState(false);

  // Category Editor state
  const [catEditingId, setCatEditingId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catAssameseName, setCatAssameseName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImage, setCatImage] = useState<string>(GALLERY_IMAGES.love);
  const [catOrder, setCatOrder] = useState(12);

  // Author Editor state
  const [authEditingId, setAuthEditingId] = useState<string | null>(null);
  const [authName, setAuthName] = useState('');
  const [authPenName, setAuthPenName] = useState('');
  const [authBio, setAuthBio] = useState('');
  const [authLang, setAuthLang] = useState('Assamese & English');
  const [authFeatured, setAuthFeatured] = useState(true);

  // SEO & Social state
  const [seoForm, setSeoForm] = useState<SiteSettings>(siteSettings);

  useEffect(() => {
    setSeoForm(siteSettings);
  }, [siteSettings]);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      await purgeRemovedAuthorDocs();
      const [allPosts, allReports, allSubs, allMsgs] = await Promise.all([
        fetchAllPostsAdmin(),
        fetchModerationReportsAdmin(),
        fetchSubscribersAdmin(),
        fetchContactMessagesAdmin(),
      ]);
      setAdminPosts(allPosts.sort((a, b) => b.publishedDate.localeCompare(a.publishedDate)));
      setReports(allReports);
      setSubscribers(allSubs);
      setMessages(allMsgs);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load admin records.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, showToast]);

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  const counts = useMemo(() => {
    return {
      published: adminPosts.filter((p) => p.status === 'published').length,
      pending: adminPosts.filter((p) => p.status === 'pending').length,
      flagged: adminPosts.filter((p) => p.status === 'flagged').length,
      rejected: adminPosts.filter((p) => p.status === 'rejected').length,
      openReports: reports.filter((r) => r.status === 'open').length,
      subscribers: subscribers.length,
      unreadMessages: messages.filter((m) => m.status === 'unread').length,
    };
  }, [adminPosts, messages, reports, subscribers]);

  const resetPostForm = () => {
    setEditingPostId(null);
    setPostTitle('');
    setPostSlug('');
    setPostContent('');
    setPostExcerpt('');
    setPostCategorySlug(publicCategories[0]?.slug || 'love-shayari');
    setPostType('shayari');
    setPostLang('Assamese');
    setPostAuthorId(publicAuthors[0]?.id || 'ananya-baruah');
    setPostAuthorName(publicAuthors[0]?.name || 'Ananya Baruah');
    setPostImage(GALLERY_IMAGES.love);
    setPostStatus('published');
    setPostFeatured(false);
    setPostDaily(false);
    setPostMetaTitle('');
    setPostMetaDesc('');
    setPostDate(new Date().toISOString().slice(0, 10));
  };

  const startEditPost = (p: ShayariPost) => {
    setEditingPostId(p.id);
    setPostTitle(p.title);
    setPostSlug(p.slug);
    setPostContent(p.content);
    setPostExcerpt(p.excerpt);
    setPostCategorySlug(p.categorySlug);
    setPostType(p.contentType);
    setPostLang(p.language);
    setPostAuthorId(p.authorId);
    setPostAuthorName(p.authorName);
    setPostImage(p.featuredImage || GALLERY_IMAGES.love);
    setPostStatus(p.status);
    setPostFeatured(p.isFeatured);
    setPostDaily(p.isDailyFeeling);
    setPostMetaTitle(p.metaTitle);
    setPostMetaDesc(p.metaDescription);
    setPostDate(p.publishedDate);
    setTab('posts');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const url = await uploadFeaturedImageFile(file);
      setPostImage(url);
      showToast('Featured image uploaded.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleGenerateAiShayari = async (e: React.FormEvent) => {
    e.preventDefault();
    const cat = publicCategories.find((c) => c.slug === aiCategorySlug) || publicCategories[0];
    const cleanAuthor = aiAuthorName.trim() || 'Editorial Pen';
    if (cleanAuthor.toLowerCase().includes('chandan kumar kakati')) {
      showToast('Please choose a different Pen / Author name.');
      return;
    }
    setGeneratingAi(true);
    try {
      const generated = await generateShayariWithAI({
        categoryName: cat.name,
        format: aiFormat,
        language: aiLanguage,
        authorName: cleanAuthor,
        topic: aiTopic.trim(),
      });
      setEditingPostId(null);
      setPostTitle(generated.title);
      setPostSlug(slugifyText(generated.title));
      setPostContent(generated.content);
      setPostExcerpt(generated.excerpt);
      setPostCategorySlug(cat.slug);
      setPostType(aiFormat);
      setPostLang(aiLanguage);
      setPostAuthorName(cleanAuthor);
      const matchedAuthor = publicAuthors.find(
        (a) =>
          a.name.toLowerCase() === cleanAuthor.toLowerCase() ||
          a.penName.toLowerCase() === cleanAuthor.toLowerCase()
      );
      setPostAuthorId(matchedAuthor ? matchedAuthor.id : slugifyText(cleanAuthor));
      setPostImage(cat.featuredImage || GALLERY_IMAGES.love);
      setPostStatus('published');
      setPostMetaTitle(generated.metaTitle);
      setPostMetaDesc(generated.metaDescription);
      showToast('AI Shayari generated and loaded into the editor below!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to generate AI Shayari right now.');
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (postAuthorName.toLowerCase().includes('chandan kumar kakati')) {
      showToast('Please enter a different Pen / Author name.');
      return;
    }
    const cat = publicCategories.find((c) => c.slug === postCategorySlug) || publicCategories[0];
    setSavingPost(true);
    try {
      const existing = editingPostId ? adminPosts.find((x) => x.id === editingPostId) : null;
      await savePostDocument({
        id: editingPostId || undefined,
        isNew: !editingPostId,
        data: {
          slug: postSlug.trim() || slugifyText(postTitle),
          title: postTitle.trim(),
          content: postContent.trim(),
          excerpt: postExcerpt.trim() || postContent.trim().slice(0, 160),
          categorySlug: cat.slug,
          categoryName: cat.name,
          contentType: postType,
          language: postLang,
          authorName: postAuthorName.trim(),
          authorId: postAuthorId || slugifyText(postAuthorName),
          authorUid: existing?.authorUid || user.uid,
          featuredImage: postImage.trim(),
          status: postStatus,
          moderationNote: existing?.moderationNote || '',
          moderatedBy: user.uid,
          isFeatured: postFeatured,
          isDailyFeeling: postDaily,
          likesCount: existing?.likesCount ?? 0,
          viewsCount: existing?.viewsCount ?? 0,
          metaTitle: postMetaTitle.trim() || `${postTitle.trim()} | Tomar Anubhav`.slice(0, 120),
          metaDescription: postMetaDesc.trim() || postContent.trim().slice(0, 160),
          publishedDate: postDate,
        },
      });
      showToast(editingPostId ? 'Shayari post updated.' : 'New Shayari post published.');
      resetPostForm();
      await Promise.all([loadAdminData(), refreshPublicContent()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save post.');
    } finally {
      setSavingPost(false);
    }
  };

  const handleModerate = async (postId: string, status: PostStatus) => {
    if (!user) return;
    const note = modNotes[postId] || '';
    if (status === 'rejected' && !note.trim()) {
      showToast('Please enter a brief moderation feedback note before rejecting.');
      return;
    }
    try {
      await moderatePostStatus({
        postId,
        status,
        moderationNote: note,
        moderatedBy: user.uid,
      });
      showToast(`Post marked as ${status}.`);
      await Promise.all([loadAdminData(), refreshPublicContent()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Moderation update failed.');
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await deletePostDocument(postId);
      showToast('Post removed.');
      await Promise.all([loadAdminData(), refreshPublicContent()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete post.');
    }
  };

  const handleResolveReport = async (report: ModerationReport, flagPost: boolean, nextStatus: 'resolved' | 'dismissed') => {
    if (!user) return;
    try {
      if (flagPost) {
        await moderatePostStatus({
          postId: report.postId,
          status: 'flagged',
          moderationNote: `Flagged from report: ${report.reason}`,
          moderatedBy: user.uid,
        });
      }
      await resolveModerationReport({
        reportId: report.id,
        status: nextStatus,
        resolutionNote: flagPost ? 'Post flagged for review.' : 'Reviewed by moderation team.',
      });
      showToast(`Report ${nextStatus}.`);
      await Promise.all([loadAdminData(), refreshPublicContent()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update report.');
    }
  };

  const handleSeedCloud = async () => {
    if (!user) return;
    try {
      const count = await seedStarterCatalogToFirestore(user.uid);
      showToast(`Synced ${count} starter items to Firestore.`);
      await Promise.all([loadAdminData(), refreshPublicContent()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to sync starter catalog.');
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const slug = catSlug.trim() || slugifyText(catName);
      await saveCategoryAdmin(
        {
          id: catEditingId || slug,
          slug,
          name: catName,
          assameseName: catAssameseName,
          description: catDesc,
          featuredImage: catImage,
          sortOrder: catOrder,
        },
        !catEditingId
      );
      showToast(catEditingId ? 'Category updated.' : 'Category created.');
      setCatEditingId(null);
      setCatName('');
      setCatAssameseName('');
      setCatSlug('');
      setCatDesc('');
      await refreshPublicContent();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save category.');
    }
  };

  const handleSaveAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      authName.toLowerCase().includes('chandan kumar kakati') ||
      authPenName.toLowerCase().includes('chandan kumar kakati')
    ) {
      showToast('Please enter a different author or pen name.');
      return;
    }
    try {
      const id = authEditingId || slugifyText(authName);
      await saveAuthorAdmin(
        {
          id,
          name: authName,
          penName: authPenName,
          bio: authBio,
          languageSpecialty: authLang,
          featured: authFeatured,
        },
        !authEditingId
      );
      showToast(authEditingId ? 'Author updated.' : 'Author added.');
      setAuthEditingId(null);
      setAuthName('');
      setAuthPenName('');
      setAuthBio('');
      await refreshPublicContent();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save author.');
    }
  };

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveSiteSettingsAdmin(seoForm);
      showToast('SEO, Social & Integration settings saved.');
      await refreshPublicContent();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save site settings.');
    }
  };

  const handleExportSubscribersCsv = () => {
    const header = 'Email,Name,Source,Status\n';
    const rows = subscribers
      .map((s) => `"${s.email}","${s.name.replace(/"/g, '""')}","${s.source}","${s.status}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tomar-anubhav-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Auth gate screens
  if (!authReady) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center text-sm text-[#6B5B80] dark:text-[#B8A8CA]">
        Verifying authentication state...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-3xl p-8 text-center">
          <ShieldCheck className="w-10 h-10 text-[#4A236E] dark:text-[#E5CCFA] mx-auto mb-4" />
          <h1 className="font-serif text-3xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-2">
            Admin &amp; Moderation Login
          </h1>
          <p className="text-sm text-[#524066] dark:text-[#CBBCE0] leading-relaxed mb-6">
            Sign in with your authorized Google account to manage Shayari posts, moderate submissions, and configure SEO settings.
          </p>
          <button
            type="button"
            onClick={loginWithGoogle}
            className="w-full py-3 rounded-xl bg-[#4A236E] hover:bg-[#3A1A57] dark:bg-[#C94B7C] dark:hover:bg-[#B03D6A] text-white text-sm font-semibold transition-colors"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-3xl p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-rose-600 mx-auto mb-4" />
          <h1 className="font-serif text-3xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-2">
            Admin Access Restricted
          </h1>
          <p className="text-sm text-[#524066] dark:text-[#CBBCE0] leading-relaxed mb-4">
            The currently signed-in account does not have administrator permissions for Tomar Anubhav.
          </p>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F5F0FA] dark:bg-[#322245] text-[#4A236E] dark:text-[#F6EFFB] text-xs font-semibold"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out &amp; Switch Account</span>
          </button>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; badge?: number }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'moderation', label: 'Moderation Queue', badge: counts.pending + counts.openReports },
    { id: 'posts', label: 'Shayari Posts & AI' },
    { id: 'categories', label: 'Categories' },
    { id: 'authors', label: 'Authors' },
    { id: 'seo', label: 'SEO & Social' },
    { id: 'audience', label: 'Subscribers & Inbox', badge: counts.unreadMessages },
  ];

  const maskedAdminEmail = BOOTSTRAPPED_ADMIN_EMAIL.replace(/^(.).+(@.+)$/, '$1••••••$2');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E7DCF2] dark:border-[#322245] mb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] font-medium mb-1">
            Tomar Anubhav Editorial Studio
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
            Admin Dashboard &amp; Content Moderation
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowAdminEmail((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#F5F0FA] dark:bg-[#241933] text-xs font-medium text-[#524066] dark:text-[#CBBCE0]"
            title="Toggle admin email visibility"
          >
            {showAdminEmail ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showAdminEmail ? user.email || BOOTSTRAPPED_ADMIN_EMAIL : maskedAdminEmail}</span>
          </button>
          <button
            type="button"
            onClick={loadAdminData}
            className="px-3.5 py-2 rounded-lg bg-[#F5F0FA] dark:bg-[#241933] text-xs font-medium text-[#4A236E] dark:text-[#EFE4FA]"
          >
            {loading ? 'Syncing...' : 'Refresh'}
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E7DCF2] dark:border-[#38284D] text-xs font-medium text-[#524066] dark:text-[#CBBCE0]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 mb-8">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              tab === item.id
                ? 'bg-[#4A236E] dark:bg-[#C94B7C] text-white'
                : 'bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] text-[#4A236E] dark:text-[#EFE4FA] hover:bg-[#F5F0FA] dark:hover:bg-[#322245]'
            }`}
          >
            <span>{item.label}</span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span className="tabular-nums opacity-90">({item.badge})</span>
            )}
          </button>
        ))}
      </div>

      {/* 1. OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-5">
              <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA] mb-1">Published Cloud Posts</p>
              <p className="font-serif text-3xl font-semibold text-[#23192D] dark:text-white tabular-nums">
                {counts.published}
              </p>
            </div>
            <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-5">
              <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA] mb-1">Pending Review</p>
              <p className="font-serif text-3xl font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                {counts.pending}
              </p>
            </div>
            <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-5">
              <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA] mb-1">Open Reports</p>
              <p className="font-serif text-3xl font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                {counts.openReports}
              </p>
            </div>
            <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-5">
              <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA] mb-1">Subscribers</p>
              <p className="font-serif text-3xl font-semibold text-[#23192D] dark:text-white tabular-nums">
                {counts.subscribers}
              </p>
            </div>
            <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-5">
              <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA] mb-1">Unread Messages</p>
              <p className="font-serif text-3xl font-semibold text-[#23192D] dark:text-white tabular-nums">
                {counts.unreadMessages}
              </p>
            </div>
            <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-5">
              <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA] mb-1">Categories</p>
              <p className="font-serif text-3xl font-semibold text-[#23192D] dark:text-white tabular-nums">
                {publicCategories.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-1">
                  AI Shayari Studio
                </h2>
                <p className="text-sm text-[#524066] dark:text-[#CBBCE0]">
                  Compose original Assamese, Hindi, or English Shayari, Poetry, Quotes, and Wishes tailored by Category and Pen Name in seconds.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setTab('posts')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C94B7C] hover:bg-[#B03D6A] text-white text-xs font-semibold"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Open AI Shayari Generator</span>
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-1">
                  Cloud Catalog &amp; Admin Security
                </h2>
                <p className="text-sm text-[#524066] dark:text-[#CBBCE0]">
                  Sync starter categories, poets, and Shayari to Firestore. Primary admin account is active with email masked in the header for privacy.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={handleSeedCloud}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#4A236E] hover:bg-[#3A1A57] dark:bg-[#38284D] text-white text-xs font-semibold"
                >
                  <Database className="w-4 h-4" />
                  <span>Sync Starter Catalog to Cloud</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. CONTENT MODERATION QUEUE TAB */}
      {tab === 'moderation' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'pending', label: `Pending Review (${counts.pending})` },
                { id: 'flagged', label: `Flagged (${counts.flagged})` },
                { id: 'rejected', label: `Rejected (${counts.rejected})` },
                { id: 'reports', label: `User Reports (${counts.openReports} open)` },
                { id: 'published', label: `Published (${counts.published})` },
              ] as const
            ).map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setModFilter(sub.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  modFilter === sub.id
                    ? 'bg-[#4A236E] dark:bg-[#C94B7C] text-white'
                    : 'bg-[#F5F0FA] dark:bg-[#241933] text-[#4A236E] dark:text-[#EFE4FA]'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>

          {modFilter === 'reports' ? (
            <div className="space-y-4">
              {reports.length === 0 ? (
                <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-10 text-center text-sm text-[#6B5B80] dark:text-[#B8A8CA]">
                  No moderation reports have been filed.
                </div>
              ) : (
                reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-rose-600 dark:text-rose-400 font-semibold">
                          Reason: {rep.reason.replace('_', ' ')} · Status: {rep.status}
                        </p>
                        <h3 className="font-serif text-xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
                          {rep.postTitle}
                        </h3>
                      </div>
                      {rep.status === 'open' && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleResolveReport(rep, true, 'resolved')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Flag Post &amp; Resolve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResolveReport(rep, false, 'dismissed')}
                            className="px-3.5 py-2 rounded-lg bg-[#F5F0FA] dark:bg-[#322245] text-[#4A236E] dark:text-[#EFE4FA] text-xs font-medium"
                          >
                            Dismiss Report
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-[#524066] dark:text-[#CBBCE0]">{rep.details}</p>
                    {rep.resolutionNote && (
                      <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA]">
                        Resolution: {rep.resolutionNote}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {adminPosts.filter((p) => p.status === modFilter).length === 0 ? (
                <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-10 text-center text-sm text-[#6B5B80] dark:text-[#B8A8CA]">
                  No posts currently in the &ldquo;{modFilter}&rdquo; queue.
                </div>
              ) : (
                adminPosts
                  .filter((p) => p.status === modFilter)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6 space-y-4"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#7D6B91] dark:text-[#B8A8CA]">
                            <span className="text-[#9D3E6B] dark:text-[#F08AB2] font-medium">
                              {p.categoryName}
                            </span>
                            <span>·</span>
                            <span>{p.language}</span>
                            <span>·</span>
                            <span>By {p.authorName}</span>
                            <span>·</span>
                            <span>{p.publishedDate}</span>
                          </div>
                          <h3 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
                            {p.title}
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {p.status !== 'published' && (
                            <button
                              type="button"
                              onClick={() => handleModerate(p.id, 'published')}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve &amp; Publish</span>
                            </button>
                          )}
                          {p.status !== 'flagged' && (
                            <button
                              type="button"
                              onClick={() => handleModerate(p.id, 'flagged')}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
                            >
                              <Flag className="w-3.5 h-3.5" />
                              <span>Flag</span>
                            </button>
                          )}
                          {p.status !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => handleModerate(p.id, 'rejected')}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => startEditPost(p)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#F5F0FA] dark:bg-[#322245] text-[#4A236E] dark:text-[#EFE4FA] text-xs font-medium"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePost(p.id)}
                            aria-label="Delete post"
                            className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-[#2E1547] dark:text-[#EFE4FA] whitespace-pre-line leading-relaxed bg-[#FDFBF8] dark:bg-[#191124] p-4 rounded-xl border border-[#EFE6F7] dark:border-[#322245]">
                        {p.content}
                      </p>

                      <div className="flex flex-col sm:flex-row gap-3">
                        <input
                          type="text"
                          value={modNotes[p.id] ?? p.moderationNote ?? ''}
                          onChange={(e) =>
                            setModNotes((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          placeholder="Moderator feedback note (required when rejecting)..."
                          className="flex-1 px-3.5 py-2 rounded-lg bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                        />
                      </div>
                    </div>
                  ))
              )}
            </div>
          )}
        </div>
      )}

      {/* 3. ADD / EDIT / AI GENERATE SHAYARI POSTS TAB */}
      {tab === 'posts' && (
        <div className="space-y-8">
          {/* AI Shayari Generator Studio */}
          <div className="bg-[#F6F0FA] dark:bg-[#191124] border border-[#DFC9EC] dark:border-[#38284D] rounded-2xl p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#C94B7C]" />
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
                    AI Shayari Generator
                  </h2>
                  <p className="text-xs text-[#524066] dark:text-[#CBBCE0]">
                    Select Category, Format, Language, and Pen/Author Name to compose an original verse directly into the editor below.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleGenerateAiShayari} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                    Category
                  </label>
                  <select
                    value={aiCategorySlug}
                    onChange={(e) => setAiCategorySlug(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                  >
                    {publicCategories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                    Format
                  </label>
                  <select
                    value={aiFormat}
                    onChange={(e) => setAiFormat(e.target.value as ContentType)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                  >
                    <option value="shayari">Shayari (Couplets)</option>
                    <option value="poetry">Poetry (Poem)</option>
                    <option value="quotes">Quotes (Emotional / Life)</option>
                    <option value="wishes">Wishes (Birthday / Anniversary)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                    Language
                  </label>
                  <select
                    value={aiLanguage}
                    onChange={(e) => setAiLanguage(e.target.value as LanguageType)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                  >
                    <option value="Assamese">Assamese (অসমীয়া)</option>
                    <option value="Hindi">Hindi (हिन्दी)</option>
                    <option value="English">English</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                    Pen / Author Name
                  </label>
                  <input
                    type="text"
                    required
                    list="tomar-anubhav-authors"
                    value={aiAuthorName}
                    onChange={(e) => setAiAuthorName(e.target.value)}
                    placeholder="Pick or type pen/author name"
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                  />
                  <datalist id="tomar-anubhav-authors">
                    {publicAuthors.map((a) => (
                      <option key={a.id} value={a.name}>
                        {a.penName}
                      </option>
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  placeholder="Optional mood or topic (e.g., rainy evening longing, Bihu morning hope, heartfelt friendship)..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                />
                <button
                  type="submit"
                  disabled={generatingAi}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#4A236E] hover:bg-[#3A1A57] dark:bg-[#C94B7C] dark:hover:bg-[#B03D6A] text-white text-xs font-semibold whitespace-nowrap disabled:opacity-60"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{generatingAi ? 'Composing Verse...' : 'Generate Shayari with AI'}</span>
                </button>
              </div>
            </form>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
                  {editingPostId ? 'Edit Shayari Post' : 'Add New Shayari'}
                </h2>
                {editingPostId && (
                  <button
                    type="button"
                    onClick={resetPostForm}
                    className="text-xs text-[#9D3E6B] dark:text-[#F08AB2] hover:underline"
                  >
                    New Post Instead
                  </button>
                )}
              </div>

              <form onSubmit={handleSavePost} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                    Post Title
                  </label>
                  <input
                    type="text"
                    required
                    value={postTitle}
                    onChange={(e) => {
                      setPostTitle(e.target.value);
                      if (!editingPostId) setPostSlug(slugifyText(e.target.value));
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                      SEO URL Slug
                    </label>
                    <input
                      type="text"
                      required
                      value={postSlug}
                      onChange={(e) => setPostSlug(slugifyText(e.target.value))}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                      Publication Date
                    </label>
                    <input
                      type="date"
                      required
                      value={postDate}
                      onChange={(e) => setPostDate(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                      Category
                    </label>
                    <select
                      value={postCategorySlug}
                      onChange={(e) => setPostCategorySlug(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                    >
                      {publicCategories.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                      Format
                    </label>
                    <select
                      value={postType}
                      onChange={(e) => setPostType(e.target.value as ContentType)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                    >
                      <option value="shayari">Shayari</option>
                      <option value="poetry">Poetry</option>
                      <option value="quotes">Quotes</option>
                      <option value="wishes">Wishes</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                      Language
                    </label>
                    <select
                      value={postLang}
                      onChange={(e) => setPostLang(e.target.value as LanguageType)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                    >
                      <option value="Assamese">Assamese</option>
                      <option value="Hindi">Hindi</option>
                      <option value="English">English</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                      Pen / Author Name
                    </label>
                    <input
                      type="text"
                      required
                      list="tomar-anubhav-authors"
                      value={postAuthorName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPostAuthorName(val);
                        const found = publicAuthors.find(
                          (a) => a.name.toLowerCase() === val.toLowerCase()
                        );
                        setPostAuthorId(found ? found.id : slugifyText(val));
                      }}
                      placeholder="Select or type Pen / Author name"
                      className="w-full px-3 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                      Moderation Status
                    </label>
                    <select
                      value={postStatus}
                      onChange={(e) => setPostStatus(e.target.value as PostStatus)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                    >
                      <option value="published">Published</option>
                      <option value="pending">Pending Review</option>
                      <option value="flagged">Flagged</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>

              <div>
                <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                  Shayari / Poetry Content
                </label>
                <textarea
                  required
                  minLength={8}
                  rows={5}
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
                />
              </div>

              {/* Featured Image Upload + Gallery */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0]">
                  Featured Image (Upload file or choose curated art)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F5F0FA] dark:bg-[#322245] text-xs font-semibold text-[#4A236E] dark:text-[#EFE4FA] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={postImage}
                    onChange={(e) => setPostImage(e.target.value)}
                    placeholder="Or image URL..."
                    className="flex-1 min-w-[180px] px-3 py-2 rounded-lg bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {Object.entries(GALLERY_IMAGES).map(([key, url]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPostImage(url)}
                      className={`px-2.5 py-1 rounded-md text-[11px] capitalize ${
                        postImage === url
                          ? 'bg-[#4A236E] text-white'
                          : 'bg-[#F5F0FA] dark:bg-[#322245] text-[#524066] dark:text-[#CBBCE0]'
                      }`}
                    >
                      {key}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-[#2E1547] dark:text-[#F6EFFB]">
                  <input
                    type="checkbox"
                    checked={postFeatured}
                    onChange={(e) => setPostFeatured(e.target.checked)}
                  />
                  <span>Feature on Homepage</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs text-[#2E1547] dark:text-[#F6EFFB]">
                  <input
                    type="checkbox"
                    checked={postDaily}
                    onChange={(e) => setPostDaily(e.target.checked)}
                  />
                  <span>Set as Daily Feeling</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={postMetaTitle}
                  onChange={(e) => setPostMetaTitle(e.target.value)}
                  placeholder="SEO Meta Title (optional)"
                  className="px-3.5 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                />
                <input
                  type="text"
                  value={postMetaDesc}
                  onChange={(e) => setPostMetaDesc(e.target.value)}
                  placeholder="SEO Meta Description (optional)"
                  className="px-3.5 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                />
              </div>

              <button
                type="submit"
                disabled={savingPost}
                className="w-full py-3 rounded-xl bg-[#4A236E] hover:bg-[#3A1A57] dark:bg-[#C94B7C] text-white text-sm font-semibold disabled:opacity-60"
              >
                {savingPost ? 'Saving...' : editingPostId ? 'Update Shayari' : 'Publish Shayari'}
              </button>
            </form>
          </div>

          {/* Cloud Posts Management List */}
          <div className="lg:col-span-6 space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
              Cloud Shayari Library ({adminPosts.length})
            </h2>
            {adminPosts.length === 0 ? (
              <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-8 text-sm text-[#6B5B80] dark:text-[#B8A8CA]">
                No cloud posts yet. Use the form on the left or click &ldquo;Sync Starter Catalog to Cloud&rdquo; in Overview.
              </div>
            ) : (
              adminPosts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-4 flex items-center gap-4"
                >
                  <div className="w-20 shrink-0 rounded-xl overflow-hidden">
                    <ResilientImage src={p.featuredImage} alt={p.title} aspectClass="aspect-square" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-lg font-semibold text-[#23192D] dark:text-[#F6EFFB] truncate">
                      {p.title}
                    </p>
                    <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA]">
                      {p.categoryName} · {p.status} · {p.publishedDate}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await togglePostFlagsAdmin({ postId: p.id, isFeatured: !p.isFeatured });
                          await Promise.all([loadAdminData(), refreshPublicContent()]);
                        }}
                        className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                          p.isFeatured ? 'text-[#C94B7C] dark:text-[#F08AB2]' : 'text-[#7D6B91]'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${p.isFeatured ? 'fill-current' : ''}`} />
                        <span>{p.isFeatured ? 'Featured' : 'Feature'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditPost(p)}
                        className="text-[11px] font-medium text-[#4A236E] dark:text-[#E5CCFA] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePost(p.id)}
                        className="text-[11px] font-medium text-rose-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        </div>
      )}

      {/* 4. CATEGORIES TAB */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6">
            <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-4">
              {catEditingId ? 'Edit Category' : 'Add Category'}
            </h2>
            <form onSubmit={handleSaveCategory} className="space-y-3.5">
              <input
                type="text"
                required
                placeholder="Category Name (e.g. Monsoon Shayari)"
                value={catName}
                onChange={(e) => {
                  setCatName(e.target.value);
                  if (!catEditingId) setCatSlug(slugifyText(e.target.value));
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
              />
              <input
                type="text"
                placeholder="Assamese Name"
                value={catAssameseName}
                onChange={(e) => setCatAssameseName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
              />
              <input
                type="text"
                required
                placeholder="Slug (e.g. monsoon-shayari)"
                value={catSlug}
                onChange={(e) => setCatSlug(slugifyText(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
              />
              <textarea
                required
                rows={3}
                placeholder="Short category description"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Image URL"
                  value={catImage}
                  onChange={(e) => setCatImage(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                />
                <input
                  type="number"
                  min={0}
                  max={1000}
                  value={catOrder}
                  onChange={(e) => setCatOrder(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB] tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#4A236E] dark:bg-[#C94B7C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{catEditingId ? 'Update Category' : 'Save Category'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {publicCategories.map((c: Category) => (
              <div
                key={c.id}
                className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="font-serif text-lg font-semibold text-[#23192D] dark:text-[#F6EFFB]">
                    {c.name} <span className="text-xs font-normal text-[#9D3E6B]">({c.assameseName})</span>
                  </p>
                  <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA] truncate">
                    /{c.slug} · Order #{c.sortOrder}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setCatEditingId(c.id);
                      setCatName(c.name);
                      setCatAssameseName(c.assameseName);
                      setCatSlug(c.slug);
                      setCatDesc(c.description);
                      setCatImage(c.featuredImage);
                      setCatOrder(c.sortOrder);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#F5F0FA] dark:bg-[#322245] text-xs font-medium text-[#4A236E] dark:text-[#EFE4FA]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteCategoryAdmin(c.id);
                      showToast('Category deleted from Firestore.');
                      await refreshPublicContent();
                    }}
                    className="p-2 text-rose-600"
                    aria-label="Delete category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. AUTHORS TAB */}
      {tab === 'authors' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6">
            <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-4">
              {authEditingId ? 'Edit Author' : 'Add Author / Poet'}
            </h2>
            <form onSubmit={handleSaveAuthor} className="space-y-3.5">
              <input
                type="text"
                required
                placeholder="Author Full Name"
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
              />
              <input
                type="text"
                required
                placeholder="Pen Name"
                value={authPenName}
                onChange={(e) => setAuthPenName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
              />
              <input
                type="text"
                required
                placeholder="Language Specialty"
                value={authLang}
                onChange={(e) => setAuthLang(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
              />
              <textarea
                required
                rows={3}
                placeholder="Poet biography"
                value={authBio}
                onChange={(e) => setAuthBio(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
              />
              <label className="inline-flex items-center gap-2 text-xs text-[#2E1547] dark:text-[#F6EFFB]">
                <input
                  type="checkbox"
                  checked={authFeatured}
                  onChange={(e) => setAuthFeatured(e.target.checked)}
                />
                <span>Featured Poet</span>
              </label>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#4A236E] dark:bg-[#C94B7C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Users className="w-4 h-4" />
                <span>{authEditingId ? 'Update Author' : 'Save Author'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {publicAuthors.map((a: Author) => (
              <div
                key={a.id}
                className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
                    {a.name} <span className="text-xs font-normal text-[#9D3E6B]">({a.penName})</span>
                  </h3>
                  <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA] mb-1.5">
                    {a.languageSpecialty}
                  </p>
                  <p className="text-xs text-[#524066] dark:text-[#CBBCE0] leading-relaxed">{a.bio}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthEditingId(a.id);
                      setAuthName(a.name);
                      setAuthPenName(a.penName);
                      setAuthBio(a.bio);
                      setAuthLang(a.languageSpecialty);
                      setAuthFeatured(a.featured);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#F5F0FA] dark:bg-[#322245] text-xs font-medium text-[#4A236E] dark:text-[#EFE4FA]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteAuthorAdmin(a.id);
                      showToast('Author removed.');
                      await refreshPublicContent();
                    }}
                    className="p-2 text-rose-600"
                    aria-label="Delete author"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. SEO, SOCIAL & GOOGLE INTEGRATIONS TAB */}
      {tab === 'seo' && (
        <form
          onSubmit={handleSaveSeo}
          className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center gap-2 text-[#4A236E] dark:text-[#E5CCFA]">
            <Globe className="w-5 h-5" />
            <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
              SEO Metadata, Social Links &amp; Google Integrations
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                Default Site Meta Title
              </label>
              <input
                type="text"
                required
                value={seoForm.siteTitle}
                onChange={(e) => setSeoForm({ ...seoForm, siteTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                Default OpenGraph Image URL
              </label>
              <input
                type="text"
                value={seoForm.ogImageUrl}
                onChange={(e) => setSeoForm({ ...seoForm, ogImageUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
              Default Meta Description
            </label>
            <textarea
              rows={2}
              required
              value={seoForm.metaDescription}
              onChange={(e) => setSeoForm({ ...seoForm, metaDescription: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
            />
          </div>

          <div className="pt-4 border-t border-[#EFE6F7] dark:border-[#322245]">
            <h3 className="font-serif text-xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-3">
              Google Analytics, Search Console &amp; AdSense
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                  Google Analytics ID (e.g. G-XXXX)
                </label>
                <input
                  type="text"
                  value={seoForm.googleAnalyticsId}
                  onChange={(e) => setSeoForm({ ...seoForm, googleAnalyticsId: e.target.value })}
                  placeholder="G-XXXXXXXXXX"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                  Search Console Verification Token
                </label>
                <input
                  type="text"
                  value={seoForm.googleSearchConsoleToken}
                  onChange={(e) =>
                    setSeoForm({ ...seoForm, googleSearchConsoleToken: e.target.value })
                  }
                  placeholder="google-site-verification content"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                  AdSense Publisher ID
                </label>
                <input
                  type="text"
                  value={seoForm.adsenseClientId}
                  onChange={(e) => setSeoForm({ ...seoForm, adsenseClientId: e.target.value })}
                  placeholder="ca-pub-xxxxxxxxxxxxxxxx"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[#2E1547] dark:text-[#F6EFFB] mt-3">
              <input
                type="checkbox"
                checked={seoForm.adsenseEnabled}
                onChange={(e) => setSeoForm({ ...seoForm, adsenseEnabled: e.target.checked })}
              />
              <span>Enable AdSense placements (renders only with valid Publisher ID)</span>
            </label>
          </div>

          <div className="pt-4 border-t border-[#EFE6F7] dark:border-[#322245]">
            <h3 className="font-serif text-xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-3">
              Social Media Profiles
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(
                [
                  ['whatsappUrl', 'WhatsApp Channel URL'],
                  ['facebookUrl', 'Facebook Page URL'],
                  ['instagramUrl', 'Instagram Profile URL'],
                  ['telegramUrl', 'Telegram Channel URL'],
                  ['youtubeUrl', 'YouTube Channel URL'],
                  ['xUrl', 'X (Twitter) Profile URL'],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1">
                    {label}
                  </label>
                  <input
                    type="text"
                    value={seoForm[field]}
                    onChange={(e) => setSeoForm({ ...seoForm, [field]: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB]"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-[#4A236E] hover:bg-[#3A1A57] dark:bg-[#C94B7C] text-white text-sm font-semibold"
          >
            Save Settings
          </button>
        </form>
      )}

      {/* 7. SUBSCRIBERS & CONTACT INBOX TAB */}
      {tab === 'audience' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-[#9D3E6B]" />
                <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
                  Newsletter Subscribers ({subscribers.length})
                </h2>
              </div>
              {subscribers.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportSubscribersCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F0FA] dark:bg-[#322245] text-xs font-medium text-[#4A236E] dark:text-[#EFE4FA]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>

            {subscribers.length === 0 ? (
              <p className="text-xs text-[#6B5B80] dark:text-[#B8A8CA]">No newsletter subscribers yet.</p>
            ) : (
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto">
                {subscribers.map((s) => (
                  <div
                    key={s.id}
                    className="p-3 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#EFE6F7] dark:border-[#322245] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#23192D] dark:text-[#F6EFFB] truncate">
                        {s.email}
                      </p>
                      <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA]">
                        {s.name || 'Reader'} · Source: {s.source}
                      </p>
                    </div>
                    <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      {s.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <FolderOpen className="w-5 h-5 text-[#9D3E6B]" />
              <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
                Contact Inbox ({messages.length})
              </h2>
            </div>

            {messages.length === 0 ? (
              <p className="text-xs text-[#6B5B80] dark:text-[#B8A8CA]">No contact messages received yet.</p>
            ) : (
              <div className="space-y-3 max-h-[460px] overflow-y-auto">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#EFE6F7] dark:border-[#322245] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#23192D] dark:text-[#F6EFFB]">
                          {m.subject}
                        </p>
                        <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA]">
                          {m.name} ({m.email}) · {m.status}
                        </p>
                      </div>
                      {m.status === 'unread' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await updateContactMessageStatus(m.id, 'read');
                            await loadAdminData();
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F5F0FA] dark:bg-[#322245] text-[11px] font-medium text-[#4A236E] dark:text-[#EFE4FA]"
                        >
                          <Check className="w-3 h-3" />
                          <span>Mark Read</span>
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-[#524066] dark:text-[#CBBCE0] leading-relaxed">
                      {m.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
