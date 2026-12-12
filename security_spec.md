# Firestore Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified document path in Firestore is denied for both reads and writes (`match /{document=**} { allow read, write: if false; }`).
2. **Verified Admin RBAC**: Only authenticated users with a verified email (`request.auth.token.email_verified == true`) matching the bootstrapped owner (`forwebsites6666@gmail.com`) or possessing an admin record at `/admins/$(request.auth.uid)` may write to any restaurant document or read `/admins`.
3. **Referential Integrity on Menu Products**: Every `/products/{productId}` document must reference an existing `/categories/{categoryId}` via `categoryId` (enforced via `existsAfter` on create and when changing `categoryId` on update so batch seeding and updates cannot create orphaned products).
4. **Core Decorative Slot Protection**: Core decorative slots (`isCore == true`) may have their image/caption cleared via `update`, never deleted (`allow delete` requires `existing().isCore == false`).
5. **Immutable Audit & Structural Fields**: `createdAt`, `addedBy`, `slotKey`, `section`, and `isCore` cannot be altered after creation; `updatedAt` must always equal server `request.time`; `updatedBy` on `/site/settings` must match `request.auth.uid`.
6. **Strict Schema & Size Bounds**: Every `string`, `list`, `map`, and path ID is strictly bounded in size and key set (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update) to prevent shadow-field injection and storage abuse.

## 2. Adversarial "Dirty Dozen" Payloads
1. **Unauthenticated Site Settings Write**: Anonymous client writes `/site/settings` -> `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: User token has `email == 'forwebsites6666@gmail.com'` with `email_verified == false` -> `PERMISSION_DENIED`.
3. **Self-Assigned Admin Escalation**: Non-admin authenticated user creates `/admins/<their-uid>` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Settings**: Admin writes `/site/settings` with extra field `isVerified: true` -> `PERMISSION_DENIED`.
5. **Invalid HEX Color Poisoning**: Admin updates `colors.hero.bg` to `"red"` or 100KB string -> `PERMISSION_DENIED`.
6. **Orphaned Product Creation**: Admin creates `/products/p1` pointing to non-existent `categoryId: "missing_cat"` -> `PERMISSION_DENIED`.
7. **Core Slot Deletion**: Admin attempts `deleteDoc` on `/decorativeSlots/slot_hero_1` (`isCore: true`) -> `PERMISSION_DENIED`.
8. **Immutable Field Tampering**: Admin updates `/decorativeSlots/slot_hero_1` changing `section` from `"hero"` to `"gallery"` or mutating `createdAt` -> `PERMISSION_DENIED`.
9. **Client-Spoofed Timestamp**: Admin creates `/categories/c1` with client `Date.now()` instead of `serverTimestamp()` (`request.time`) -> `PERMISSION_DENIED`.
10. **Path ID Poisoning**: Request targets `/products/<200-char invalid id with spaces or slashes>` -> `PERMISSION_DENIED`.
11. **Unbounded Array / Payload Exhaustion**: Admin creates `/products/p1` with 25 price entries or a 2,000-character product name -> `PERMISSION_DENIED`.
12. **Unauthorized Admin List Read**: Authenticated non-admin customer attempts `getDocs(collection(db, 'admins'))` -> `PERMISSION_DENIED`.
