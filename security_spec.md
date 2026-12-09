# Security Specification — Tomar Anubhav

## 1. Data Invariants
1. **Published Visibility Invariant**: Only posts with `status == 'published'` are publicly readable or listable. Draft/pending, flagged, and rejected posts are visible strictly to their `authorUid` or an admin.
2. **Moderation Integrity Invariant**: Community-submitted posts created by non-admin users MUST start with `status == 'pending'`, `isFeatured == false`, `isDailyFeeling == false`, `likesCount == 0`, `viewsCount == 0`, `moderatedBy == ''`, `moderationNote == ''`, and `authorUid == request.auth.uid`.
3. **Immutable Audit Invariant**: `createdAt` and `authorUid` on posts, `createdAt` and `reporterUid` on moderation reports, and `createdAt` on categories/authors/subscribers/contactMessages can never be altered after creation.
4. **Temporal Integrity Invariant**: All `createdAt` fields on creation and `updatedAt` fields on creation/update MUST equal `request.time`.
5. **PII Isolation Invariant**: `subscribers` (email) and `contactMessages` (name, email, message) can be created by visitors with strict field validation, but `get`, `list`, `update`, and `delete` are strictly restricted to verified admins (`isAdmin()`).
6. **Verified Admin Invariant**: Admin access requires `request.auth != null && request.auth.token.email_verified == true` matching the bootstrapped admin email or an existing `/admins/{uid}` document.
7. **Slug & ID Hardening Invariant**: Every document ID path parameter on single-doc operations must pass `isValidId` (`^[a-zA-Z0-9_\-]+$`, max 128 chars), and every string field has explicit `.size()` bounds.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Post Submit**: Non-admin user attempts `create` on `/posts/p1` with `authorUid: "someone-else"`. -> `PERMISSION_DENIED`.
2. **Moderation Bypass on Submit**: Non-admin user attempts `create` on `/posts/p2` with `status: "published"` or `isFeatured: true`. -> `PERMISSION_DENIED`.
3. **Shadow Field Injection**: User or visitor attempts `create` on `/subscribers/s1` with extra ghost field `isAdmin: true`. -> `PERMISSION_DENIED`.
4. **Email Spoofing Attack**: Attacker signs in with admin email where `email_verified: false` and tries to list `/subscribers`. -> `PERMISSION_DENIED`.
5. **PII Scraping Attack**: Unauthenticated user or regular signed-in reader executes `list` or `get` on `/subscribers` or `/contactMessages`. -> `PERMISSION_DENIED`.
6. **Blanket List Query Bypass**: Unauthenticated user queries `/posts` without `where('status', '==', 'published')`. -> `PERMISSION_DENIED`.
7. **Value Poisoning on Update**: Author updates `title` with a 10,000-character string or invalid type (`title: 12345`). -> `PERMISSION_DENIED`.
8. **Published Post Tampering**: Non-admin author attempts to edit a post whose `status` is already `'published'`. -> `PERMISSION_DENIED`.
9. **ID Poisoning**: Attacker attempts `create` at `/subscribers/../../admins/hacker` or a 1,500-char doc ID. -> `PERMISSION_DENIED`.
10. **Timestamp Backdating**: Attacker submits `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`. -> `PERMISSION_DENIED`.
11. **Self-Role Escalation**: Authenticated user attempts `set` on `/admins/{theirUid}` with `role: "admin"`. -> `PERMISSION_DENIED`.
12. **Orphaned Moderation Report**: Signed-in user attempts to create `/moderationReports/r1` referencing a nonexistent `postId`. -> `PERMISSION_DENIED`.
