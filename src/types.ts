export type ContentType = 'shayari' | 'poetry' | 'quotes' | 'wishes';
export type LanguageType = 'Assamese' | 'Hindi' | 'English';
export type PostStatus = 'published' | 'pending' | 'rejected' | 'flagged';
export type ReportReason = 'spam' | 'copyright' | 'offensive' | 'misplaced_category' | 'other';
export type ReportStatus = 'open' | 'resolved' | 'dismissed';

export const VALIDATION_LIMITS = {
  SLUG_PATTERN: /^[a-z0-9-]+$/,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  TITLE_MIN: 2,
  TITLE_MAX: 180,
  CONTENT_MIN: 8,
  CONTENT_MAX: 5000,
  EXCERPT_MAX: 320,
  AUTHOR_NAME_MAX: 100,
  MODERATION_NOTE_MAX: 500,
  META_TITLE_MAX: 140,
  META_DESC_MAX: 220,
  MESSAGE_MIN: 10,
  MESSAGE_MAX: 2000,
} as const;

export interface ShayariPost {
  id: string;
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  categorySlug: string;
  categoryName: string;
  contentType: ContentType;
  language: LanguageType;
  authorName: string;
  authorId: string;
  authorUid: string;
  featuredImage: string;
  status: PostStatus;
  moderationNote: string;
  moderatedBy: string;
  isFeatured: boolean;
  isDailyFeeling: boolean;
  likesCount: number;
  viewsCount: number;
  metaTitle: string;
  metaDescription: string;
  publishedDate: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isSeed?: boolean;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  assameseName: string;
  description: string;
  featuredImage: string;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Author {
  id: string;
  name: string;
  penName: string;
  bio: string;
  languageSpecialty: string;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ModerationReport {
  id: string;
  postId: string;
  postTitle: string;
  reporterUid: string;
  reason: ReportReason;
  details: string;
  status: ReportStatus;
  resolutionNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Subscriber {
  id: string;
  email: string;
  name: string;
  source: string;
  status: 'active' | 'unsubscribed';
  createdAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt?: unknown;
}

export interface SiteSettings {
  siteTitle: string;
  metaDescription: string;
  ogImageUrl: string;
  googleAnalyticsId: string;
  googleSearchConsoleToken: string;
  adsenseClientId: string;
  adsenseEnabled: boolean;
  whatsappUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  telegramUrl: string;
  youtubeUrl: string;
  xUrl: string;
  updatedAt?: unknown;
}
