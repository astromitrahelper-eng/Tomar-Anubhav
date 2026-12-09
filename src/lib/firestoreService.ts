import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_AUTHORS,
  INITIAL_CATEGORIES,
  INITIAL_POSTS,
} from './seedData';
import type {
  Author,
  Category,
  ContactMessage,
  ModerationReport,
  PostStatus,
  ReportReason,
  ReportStatus,
  ShayariPost,
  SiteSettings,
  Subscriber,
} from '../types';
import { VALIDATION_LIMITS } from '../types';

export function slugifyText(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return base.length >= 2 ? base.slice(0, 120) : `shayari-${Date.now()}`;
}

export function sanitizeId(input: string): string {
  const clean = input.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  return clean.length > 0 ? clean : `id_${Date.now()}`;
}

export async function fetchPublishedPosts(): Promise<ShayariPost[]> {
  const path = 'posts';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShayariPost, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserOwnPosts(uid: string): Promise<ShayariPost[]> {
  const path = 'posts';
  try {
    const q = query(
      collection(db, path),
      where('authorUid', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShayariPost, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllPostsAdmin(): Promise<ShayariPost[]> {
  const path = 'posts';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShayariPost, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchCategories(): Promise<Category[]> {
  const path = 'categories';
  try {
    const q = query(collection(db, path), orderBy('sortOrder', 'asc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAuthors(): Promise<Author[]> {
  const path = 'authors';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Author, 'id'>) }))
      .filter(
        (a) =>
          !a.name.toLowerCase().includes('chandan kumar kakati') &&
          !a.penName.toLowerCase().includes('chandan kumar kakati')
      );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  const path = 'siteSettings/general';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'general'));
    if (!snap.exists()) return null;
    return snap.data() as SiteSettings;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function checkIsAdminUser(uid: string, email: string | null | undefined, emailVerified: boolean | undefined): Promise<boolean> {
  if (!emailVerified) return false;
  if (email?.trim().toLowerCase() === 'astromitrahelper@gmail.com') return true;
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function savePostDocument(params: {
  id?: string;
  data: Omit<ShayariPost, 'id' | 'createdAt' | 'updatedAt' | 'isSeed'>;
  isNew: boolean;
}): Promise<string> {
  const docId = params.id ? sanitizeId(params.id) : sanitizeId(`${params.data.slug}-${Date.now().toString(36)}`);
  const path = `posts/${docId}`;

  const payload = {
    slug: slugifyText(params.data.slug).slice(0, 140),
    title: params.data.title.trim().slice(0, VALIDATION_LIMITS.TITLE_MAX),
    content: params.data.content.trim().slice(0, VALIDATION_LIMITS.CONTENT_MAX),
    excerpt: params.data.excerpt.trim().slice(0, VALIDATION_LIMITS.EXCERPT_MAX),
    categorySlug: slugifyText(params.data.categorySlug).slice(0, 80),
    categoryName: params.data.categoryName.trim().slice(0, 80),
    contentType: params.data.contentType,
    language: params.data.language,
    authorName: params.data.authorName.trim().slice(0, VALIDATION_LIMITS.AUTHOR_NAME_MAX),
    authorId: sanitizeId(params.data.authorId),
    authorUid: params.data.authorUid,
    featuredImage: params.data.featuredImage.trim().slice(0, 500),
    status: params.data.status,
    moderationNote: params.data.moderationNote.trim().slice(0, VALIDATION_LIMITS.MODERATION_NOTE_MAX),
    moderatedBy: params.data.moderatedBy.trim().slice(0, 128),
    isFeatured: Boolean(params.data.isFeatured),
    isDailyFeeling: Boolean(params.data.isDailyFeeling),
    likesCount: Math.max(0, Math.floor(params.data.likesCount)),
    viewsCount: Math.max(0, Math.floor(params.data.viewsCount)),
    metaTitle: params.data.metaTitle.trim().slice(0, VALIDATION_LIMITS.META_TITLE_MAX),
    metaDescription: params.data.metaDescription.trim().slice(0, VALIDATION_LIMITS.META_DESC_MAX),
    publishedDate: params.data.publishedDate.trim().slice(0, 24),
  };

  try {
    if (params.isNew) {
      await setDoc(doc(db, 'posts', docId), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'posts', docId), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, params.isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function moderatePostStatus(params: {
  postId: string;
  status: PostStatus;
  moderationNote: string;
  moderatedBy: string;
}) {
  const path = `posts/${params.postId}`;
  try {
    await updateDoc(doc(db, 'posts', params.postId), {
      status: params.status,
      moderationNote: params.moderationNote.trim().slice(0, VALIDATION_LIMITS.MODERATION_NOTE_MAX),
      moderatedBy: params.moderatedBy.trim().slice(0, 128),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function togglePostFlagsAdmin(params: {
  postId: string;
  isFeatured?: boolean;
  isDailyFeeling?: boolean;
}) {
  const path = `posts/${params.postId}`;
  const patch: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (typeof params.isFeatured === 'boolean') patch.isFeatured = params.isFeatured;
  if (typeof params.isDailyFeeling === 'boolean') patch.isDailyFeeling = params.isDailyFeeling;
  try {
    await updateDoc(doc(db, 'posts', params.postId), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePostDocument(postId: string) {
  const path = `posts/${postId}`;
  try {
    await deleteDoc(doc(db, 'posts', postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleLikeOnPost(post: ShayariPost, userId: string): Promise<boolean> {
  const likeRef = doc(db, 'posts', post.id, 'likes', userId);
  const postRef = doc(db, 'posts', post.id);
  const path = `posts/${post.id}/likes/${userId}`;
  try {
    const existingLike = await getDoc(likeRef);
    const batch = writeBatch(db);
    if (existingLike.exists()) {
      batch.delete(likeRef);
      batch.update(postRef, { likesCount: Math.max(0, post.likesCount - 1) });
      await batch.commit();
      return false;
    } else {
      batch.set(likeRef, { userId, createdAt: serverTimestamp() });
      batch.update(postRef, { likesCount: post.likesCount + 1 });
      await batch.commit();
      return true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserBookmarks(userId: string): Promise<string[]> {
  const path = `users/${userId}/bookmarks`;
  try {
    const snap = await getDocs(query(collection(db, 'users', userId, 'bookmarks'), limit(100)));
    return snap.docs.map((d) => d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleUserBookmarkCloud(userId: string, postId: string, currentlyBookmarked: boolean) {
  const path = `users/${userId}/bookmarks/${postId}`;
  try {
    if (currentlyBookmarked) {
      await deleteDoc(doc(db, 'users', userId, 'bookmarks', postId));
    } else {
      await setDoc(doc(db, 'users', userId, 'bookmarks', postId), {
        postId,
        userId,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitModerationReport(params: {
  postId: string;
  postTitle: string;
  reporterUid: string;
  reason: ReportReason;
  details: string;
}) {
  const reportId = sanitizeId(`rep_${params.postId}_${Date.now().toString(36)}`);
  const path = `moderationReports/${reportId}`;
  try {
    await setDoc(doc(db, 'moderationReports', reportId), {
      postId: sanitizeId(params.postId),
      postTitle: params.postTitle.trim().slice(0, 180),
      reporterUid: params.reporterUid,
      reason: params.reason,
      details: params.details.trim().slice(0, 500),
      status: 'open',
      resolutionNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchModerationReportsAdmin(): Promise<ModerationReport[]> {
  const path = 'moderationReports';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ModerationReport, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function resolveModerationReport(params: {
  reportId: string;
  status: ReportStatus;
  resolutionNote: string;
}) {
  const path = `moderationReports/${params.reportId}`;
  try {
    await updateDoc(doc(db, 'moderationReports', params.reportId), {
      status: params.status,
      resolutionNote: params.resolutionNote.trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function subscribeNewsletter(email: string, name: string, source: string) {
  const cleanEmail = email.trim().toLowerCase();
  if (!VALIDATION_LIMITS.EMAIL_PATTERN.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  const docId = sanitizeId(`sub_${cleanEmail.replace(/[@.]/g, '_')}`);
  const path = `subscribers/${docId}`;
  try {
    await setDoc(doc(db, 'subscribers', docId), {
      email: cleanEmail.slice(0, 160),
      name: name.trim().slice(0, 100),
      source: source.trim().slice(0, 60),
      status: 'active',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchSubscribersAdmin(): Promise<Subscriber[]> {
  const path = 'subscribers';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Subscriber, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitContactMessage(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const msgId = sanitizeId(`msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`);
  const path = `contactMessages/${msgId}`;
  try {
    await setDoc(doc(db, 'contactMessages', msgId), {
      name: params.name.trim().slice(0, 100),
      email: params.email.trim().toLowerCase().slice(0, 160),
      subject: params.subject.trim().slice(0, 160),
      message: params.message.trim().slice(0, 2000),
      status: 'unread',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchContactMessagesAdmin(): Promise<ContactMessage[]> {
  const path = 'contactMessages';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactMessageStatus(messageId: string, status: 'unread' | 'read' | 'replied') {
  const path = `contactMessages/${messageId}`;
  try {
    await updateDoc(doc(db, 'contactMessages', messageId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveCategoryAdmin(cat: Omit<Category, 'createdAt' | 'updatedAt'>, isNew: boolean) {
  const catId = sanitizeId(cat.id || cat.slug);
  const path = `categories/${catId}`;
  const payload = {
    slug: slugifyText(cat.slug).slice(0, 80),
    name: cat.name.trim().slice(0, 80),
    assameseName: cat.assameseName.trim().slice(0, 100),
    description: cat.description.trim().slice(0, 320),
    featuredImage: cat.featuredImage.trim().slice(0, 500),
    sortOrder: Math.max(0, Math.min(1000, Math.floor(cat.sortOrder))),
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'categories', catId), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'categories', catId), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCategoryAdmin(categoryId: string) {
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveAuthorAdmin(author: Omit<Author, 'createdAt' | 'updatedAt'>, isNew: boolean) {
  const authorId = sanitizeId(author.id || slugifyText(author.name));
  const path = `authors/${authorId}`;
  const payload = {
    name: author.name.trim().slice(0, 100),
    penName: author.penName.trim().slice(0, 100),
    bio: author.bio.trim().slice(0, 500),
    languageSpecialty: author.languageSpecialty.trim().slice(0, 60),
    featured: Boolean(author.featured),
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'authors', authorId), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'authors', authorId), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteAuthorAdmin(authorId: string) {
  const path = `authors/${authorId}`;
  try {
    await deleteDoc(doc(db, 'authors', authorId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function purgeRemovedAuthorDocs(): Promise<number> {
  try {
    const snap = await getDocs(query(collection(db, 'authors'), limit(50)));
    let removed = 0;
    for (const d of snap.docs) {
      const data = d.data() as Partial<Author>;
      const full = `${data.name || ''} ${data.penName || ''}`.toLowerCase();
      if (full.includes('chandan kumar kakati')) {
        await deleteDoc(doc(db, 'authors', d.id));
        removed++;
      }
    }
    return removed;
  } catch {
    return 0;
  }
}

export async function saveSiteSettingsAdmin(settings: SiteSettings) {
  const path = 'siteSettings/general';
  try {
    await setDoc(doc(db, 'siteSettings', 'general'), {
      siteTitle: settings.siteTitle.trim().slice(0, 120),
      metaDescription: settings.metaDescription.trim().slice(0, 220),
      ogImageUrl: settings.ogImageUrl.trim().slice(0, 500),
      googleAnalyticsId: settings.googleAnalyticsId.trim().slice(0, 60),
      googleSearchConsoleToken: settings.googleSearchConsoleToken.trim().slice(0, 120),
      adsenseClientId: settings.adsenseClientId.trim().slice(0, 60),
      adsenseEnabled: Boolean(settings.adsenseEnabled),
      whatsappUrl: settings.whatsappUrl.trim().slice(0, 300),
      facebookUrl: settings.facebookUrl.trim().slice(0, 300),
      instagramUrl: settings.instagramUrl.trim().slice(0, 300),
      telegramUrl: settings.telegramUrl.trim().slice(0, 300),
      youtubeUrl: settings.youtubeUrl.trim().slice(0, 300),
      xUrl: settings.xUrl.trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedStarterCatalogToFirestore(adminUid: string): Promise<number> {
  const batch = writeBatch(db);
  let count = 0;

  for (const cat of INITIAL_CATEGORIES) {
    batch.set(doc(db, 'categories', cat.id), {
      slug: cat.slug,
      name: cat.name,
      assameseName: cat.assameseName,
      description: cat.description,
      featuredImage: cat.featuredImage,
      sortOrder: cat.sortOrder,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count++;
  }

  for (const author of INITIAL_AUTHORS) {
    batch.set(doc(db, 'authors', author.id), {
      name: author.name,
      penName: author.penName,
      bio: author.bio,
      languageSpecialty: author.languageSpecialty,
      featured: author.featured,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count++;
  }

  for (const post of INITIAL_POSTS) {
    batch.set(doc(db, 'posts', post.id), {
      slug: post.slug,
      title: post.title,
      content: post.content,
      excerpt: post.excerpt,
      categorySlug: post.categorySlug,
      categoryName: post.categoryName,
      contentType: post.contentType,
      language: post.language,
      authorName: post.authorName,
      authorId: post.authorId,
      authorUid: adminUid,
      featuredImage: post.featuredImage,
      status: post.status,
      moderationNote: post.moderationNote,
      moderatedBy: adminUid,
      isFeatured: post.isFeatured,
      isDailyFeeling: post.isDailyFeeling,
      likesCount: post.likesCount,
      viewsCount: post.viewsCount,
      metaTitle: post.metaTitle,
      metaDescription: post.metaDescription,
      publishedDate: post.publishedDate,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count++;
  }

  batch.set(doc(db, 'siteSettings', 'general'), {
    ...DEFAULT_SITE_SETTINGS,
    updatedAt: serverTimestamp(),
  });
  count++;

  try {
    await batch.commit();
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}

export async function uploadFeaturedImageFile(file: File): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in first to upload featured images.');
  }
  const idToken = await user.getIdToken();
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.readAsDataURL(file);
  });

  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ dataUrl, fileName: file.name }),
  });

  const body = (await res.json()) as { url?: string; error?: string };
  if (!res.ok || !body.url) {
    throw new Error(body.error || 'Image upload failed.');
  }
  return body.url;
}

export async function generateShayariWithAI(params: {
  categoryName: string;
  format: 'shayari' | 'poetry' | 'quotes' | 'wishes';
  language: 'Assamese' | 'Hindi' | 'English';
  authorName: string;
  topic?: string;
}): Promise<{
  title: string;
  content: string;
  excerpt: string;
  metaTitle: string;
  metaDescription: string;
}> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with an authorized admin account first.');
  }
  const idToken = await user.getIdToken();

  const res = await fetch('/api/generate-shayari', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(params),
  });

  const body = (await res.json()) as {
    title?: string;
    content?: string;
    excerpt?: string;
    metaTitle?: string;
    metaDescription?: string;
    error?: string;
  };
  if (!res.ok || !body.title || !body.content) {
    throw new Error(body.error || 'AI Shayari generation failed.');
  }

  return {
    title: body.title,
    content: body.content,
    excerpt: body.excerpt || body.content.slice(0, 150),
    metaTitle: body.metaTitle || `${body.title} | Tomar Anubhav`,
    metaDescription: body.metaDescription || body.content.slice(0, 155),
  };
}

