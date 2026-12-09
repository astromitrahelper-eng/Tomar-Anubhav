import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, signInWithGoogle, signOutUser, testConnection } from '../lib/firebase';
import {
  checkIsAdminUser,
  fetchAuthors,
  fetchCategories,
  fetchPublishedPosts,
  fetchSiteSettings,
  fetchUserBookmarks,
  toggleLikeOnPost,
  toggleUserBookmarkCloud,
} from '../lib/firestoreService';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_AUTHORS,
  INITIAL_CATEGORIES,
  INITIAL_POSTS,
} from '../lib/seedData';
import type { Author, Category, LanguageType, ShayariPost, SiteSettings } from '../types';

export type SelectedLanguage = 'All' | LanguageType;

interface AppContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  selectedLanguage: SelectedLanguage;
  setSelectedLanguage: (lang: SelectedLanguage) => void;
  allPosts: ShayariPost[];
  posts: ShayariPost[];
  categories: Category[];
  authors: Author[];
  siteSettings: SiteSettings;
  bookmarks: string[];
  likedIds: string[];
  loadingContent: boolean;
  refreshPublicContent: () => Promise<void>;
  toggleBookmark: (postId: string) => Promise<void>;
  toggleLike: (post: ShayariPost) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const BOOKMARKS_KEY = 'tomar_anubhav_bookmarks';
const LIKES_KEY = 'tomar_anubhav_likes';
const THEME_KEY = 'tomar_anubhav_theme';
const LANGUAGE_KEY = 'tomar_anubhav_language';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [selectedLanguage, setSelectedLanguageState] = useState<SelectedLanguage>(() => {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    if (saved === 'Assamese' || saved === 'Hindi' || saved === 'English' || saved === 'All') {
      return saved;
    }
    return 'All';
  });

  const [cloudPosts, setCloudPosts] = useState<ShayariPost[]>([]);
  const [cloudCategories, setCloudCategories] = useState<Category[]>([]);
  const [cloudAuthors, setCloudAuthors] = useState<Author[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loadingContent, setLoadingContent] = useState(true);

  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [likedIds, setLikedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LIKES_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const setSelectedLanguage = useCallback(
    (lang: SelectedLanguage) => {
      setSelectedLanguageState(lang);
      localStorage.setItem(LANGUAGE_KEY, lang);
      showToast(
        lang === 'All'
          ? 'Showing all languages (Assamese, Hindi, English).'
          : `Showing ${lang} Shayari & Poetry only.`
      );
    },
    [showToast]
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const refreshPublicContent = useCallback(async () => {
    setLoadingContent(true);
    try {
      const [fetchedPosts, fetchedCats, fetchedAuthors, fetchedSettings] = await Promise.all([
        fetchPublishedPosts(),
        fetchCategories(),
        fetchAuthors(),
        fetchSiteSettings(),
      ]);
      setCloudPosts(fetchedPosts);
      setCloudCategories(fetchedCats);
      setCloudAuthors(fetchedAuthors);
      if (fetchedSettings) {
        setSiteSettings(fetchedSettings);
      }
    } catch (err) {
      console.warn('Using editorial baseline catalog while cloud sync initializes:', err);
    } finally {
      setLoadingContent(false);
    }
  }, []);

  useEffect(() => {
    testConnection();
    refreshPublicContent();
  }, [refreshPublicContent]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const adminStatus = await checkIsAdminUser(
          nextUser.uid,
          nextUser.email,
          nextUser.emailVerified
        );
        setIsAdmin(adminStatus);
        try {
          const cloudBookmarks = await fetchUserBookmarks(nextUser.uid);
          setBookmarks((prev) => Array.from(new Set([...prev, ...cloudBookmarks])));
        } catch {
          // Keep local bookmarks if offline
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Full merged catalog (used for slug lookup & admin reference)
  const allPosts = useMemo(() => {
    const map = new Map<string, ShayariPost>();
    for (const p of INITIAL_POSTS) {
      map.set(p.slug, p);
    }
    for (const p of cloudPosts) {
      map.set(p.slug, p);
    }
    return Array.from(map.values()).sort((a, b) =>
      b.publishedDate.localeCompare(a.publishedDate)
    );
  }, [cloudPosts]);

  // Strict language-filtered view: when Assamese, Hindi, or English is chosen, ONLY that language is shown
  const posts = useMemo(() => {
    if (selectedLanguage === 'All') return allPosts;
    return allPosts.filter((p) => p.language === selectedLanguage);
  }, [allPosts, selectedLanguage]);

  const categories = useMemo(() => {
    const map = new Map<string, Category>();
    for (const c of INITIAL_CATEGORIES) {
      map.set(c.slug, c);
    }
    for (const c of cloudCategories) {
      map.set(c.slug, c);
    }
    return Array.from(map.values()).sort((a, b) => a.sortOrder - b.sortOrder);
  }, [cloudCategories]);

  const authors = useMemo(() => {
    const map = new Map<string, Author>();
    for (const a of INITIAL_AUTHORS) {
      map.set(a.id, a);
    }
    for (const a of cloudAuthors) {
      map.set(a.id, a);
    }
    return Array.from(map.values()).filter(
      (a) =>
        !a.name.toLowerCase().includes('chandan kumar kakati') &&
        !a.penName.toLowerCase().includes('chandan kumar kakati')
    );
  }, [cloudAuthors]);

  const toggleBookmark = useCallback(
    async (postId: string) => {
      const exists = bookmarks.includes(postId);
      const next = exists ? bookmarks.filter((id) => id !== postId) : [...bookmarks, postId];
      setBookmarks(next);
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      showToast(exists ? 'Removed from your saved verses.' : 'Saved to your favourites.');

      if (user && !postId.includes('seed')) {
        try {
          if (cloudPosts.some((p) => p.id === postId)) {
            await toggleUserBookmarkCloud(user.uid, postId, exists);
          }
        } catch {
          // Local persistence still preserved
        }
      }
    },
    [bookmarks, cloudPosts, showToast, user]
  );

  const toggleLike = useCallback(
    async (post: ShayariPost) => {
      const alreadyLiked = likedIds.includes(post.id);
      const nextLiked = alreadyLiked
        ? likedIds.filter((id) => id !== post.id)
        : [...likedIds, post.id];
      setLikedIds(nextLiked);
      localStorage.setItem(LIKES_KEY, JSON.stringify(nextLiked));

      if (user && cloudPosts.some((p) => p.id === post.id)) {
        try {
          const likedNow = await toggleLikeOnPost(post, user.uid);
          setCloudPosts((prev) =>
            prev.map((p) =>
              p.id === post.id
                ? { ...p, likesCount: Math.max(0, p.likesCount + (likedNow ? 1 : -1)) }
                : p
            )
          );
        } catch {
          // Keep optimistic UI feedback
        }
      }
    },
    [cloudPosts, likedIds, user]
  );

  const loginWithGoogle = useCallback(async () => {
    await signInWithGoogle();
  }, []);

  const logout = useCallback(async () => {
    await signOutUser();
    showToast('Signed out.');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        theme,
        toggleTheme,
        selectedLanguage,
        setSelectedLanguage,
        allPosts,
        posts,
        categories,
        authors,
        siteSettings,
        bookmarks,
        likedIds,
        loadingContent,
        refreshPublicContent,
        toggleBookmark,
        toggleLike,
        loginWithGoogle,
        logout,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
