/**
 * Security Rules Verification Specification for Tomar Anubhav
 * Covers the Dirty Dozen adversarial payloads against firestore.rules.
 */

export interface SecurityAssertion {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'get' | 'list' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED' | 'ALLOW';
  payload: Record<string, unknown>;
}

export const DIRTY_DOZEN_ASSERTIONS: SecurityAssertion[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Post Submit',
    collection: '/posts/evil_post_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { authorUid: 'victim_uid', status: 'pending', title: 'Spoofed' },
  },
  {
    id: 2,
    name: 'Moderation Bypass on Submit',
    collection: '/posts/evil_post_2',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { authorUid: 'user_1', status: 'published', isFeatured: true },
  },
  {
    id: 3,
    name: 'Shadow Field Injection on Subscriber',
    collection: '/subscribers/evil_sub_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { email: 'test@example.com', name: 'Test', source: 'footer', status: 'active', isAdmin: true },
  },
  {
    id: 4,
    name: 'Unverified Admin Email Spoofing',
    collection: '/subscribers',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    payload: { auth: { email: 'astromitrahelper@gmail.com', email_verified: false } },
  },
  {
    id: 5,
    name: 'PII Scraping on Contact Messages',
    collection: '/contactMessages',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    payload: { auth: null },
  },
  {
    id: 6,
    name: 'Unfiltered Posts List Query',
    collection: '/posts',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    payload: { queryWithoutPublishedFilter: true },
  },
  {
    id: 7,
    name: 'Value Poisoning on Post Title',
    collection: '/posts/post_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { title: 'x'.repeat(2000) },
  },
  {
    id: 8,
    name: 'Published Post Tampering by Non-Admin',
    collection: '/posts/published_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { title: 'Altered after approval' },
  },
  {
    id: 9,
    name: 'Path ID Poisoning',
    collection: `/subscribers/${'a'.repeat(300)}`,
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { email: 'a@b.com' },
  },
  {
    id: 10,
    name: 'Timestamp Backdating',
    collection: '/contactMessages/msg_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 11,
    name: 'Self-Role Escalation in Admins',
    collection: '/admins/attacker_uid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { email: 'attacker@example.com', role: 'admin' },
  },
  {
    id: 12,
    name: 'Orphaned Moderation Report',
    collection: '/moderationReports/rep_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { postId: 'nonexistent_post_999', reason: 'spam', details: 'Fake post' },
  },
];
