# Netsa — Overview: `users`, `artists`, `organizers`

This overview summarizes the final TypeScript interfaces and Mongoose schemas you created for Netsa: a compact `` collection for auth & common data, and two role-specific collections `` and `` for profile, media, availability and stats.

It explains the intent, key fields, relationships, indexing strategy, consistency patterns (transactions), and operational notes for migration, scaling and common read/write patterns.

---

## Purpose & Rationale

- **Separation of concerns**: keep authentication, global metadata and unique constraints (like `email`) in a small, fast `users` collection. Put role-specific, often-large or frequently-changing data in `artists` and `organizers` collections.
- **Scalability**: role docs can grow independently (media, availability, stats) without making the `users` doc huge.
- **Security & compliance**: sensitive auth/KYC fields remain centralized in `users`. Role-specific business data can have different access controls.
- **Performance**: denormalize a few quick-read fields (`users.cached`) to avoid joins for discovery and listing pages.

---

## Collections & Key Fields

### `users` (compact — auth & common)

- **Purpose**: authentication, contact, global flags, light cached fields for discovery.
- **Key fields**: `email` (unique), `authProvider`, `passwordHash` (optional), `role`, `profileImageUrl`, `kycStatus`, `devices[]`, `cached` (slug, primaryCity, featured, averageRating, totalReviews), `createdAt`, `updatedAt`.
- **Important rules**: keep `email` only here (prevents uniqueness duplicates). `cached` contains denormalized fields synchronized from role docs.

### `artists` (role profile)

- **Purpose**: artist profile, gallery thumbnails, booking preferences, availability pointer and cached stats.
- **Key fields**: `userId` (unique index), `firstName`, `lastName`, `userName`, `artistType`, `specialities` (skills), `bio`, `portfolioThumbs`, `galleryCount`, `availabilityId`, `stats` (averageRating, totalReviews, profileViews, lastGigAt, totalEarnings), `featuredUntil`, `createdAt`, `updatedAt`.
- **Note**: `availabilityId` references a separate `availability` collection to keep calendar data scalable and queryable.

### `organizers` (role profile)

- **Purpose**: organization/business profile, billing, organizer-specific stats and verification.
- **Key fields**: `userId` (unique index), `organizationName`, `organizationType`, `bio`, `organizationWebsite`, `billingDetails`, `organizerStats` (gigsPosted, averageRating), `verification` (businessVerified, gstNumber), `createdAt`, `updatedAt`.

---

## Indexing Strategy (high-level)

- `users`: index `email` (unique), `role`, `cached.primaryCity`, `cached.featured` + `cached.averageRating`, `referralCode`.
- `artists`: unique `userId`, compound index on `artistType`, `specialities`, `genres` (search filters), indexes on `stats.averageRating` and `featuredUntil` for discovery sorting.
- `organizers`: unique `userId`, index `organizationName`, index `organizerStats.averageRating`.

Indexes are chosen to make discovery queries, sorted lists, and joins efficient without bloating single documents.

---

## Relationships & Read Patterns

- **One-to-one**: `users._id` ↔ `artists.userId` / `organizers.userId`.
- **Reference for heavy sub-docs**: `artists.availabilityId` → `availability` collection for calendar data.
- **Read examples**:
  - Discovery lists: read from `users.cached` (no join).
  - Full profile: fetch `users` (by slug or id) then `artists` (by `userId`) — or use `$lookup` to combine in one aggregation.

---

## Data Consistency & Transactions

- Use MongoDB multi-document transactions (via Mongoose sessions) for flows that must be atomic across collections — e.g., **create user + create artist + create availability** or **booking + payment + payouts update**.
- Example transaction pattern (Mongoose):
  ```js
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    // create user, artist, etc. with { session }
    await session.commitTransaction();
  } catch (err) {
    await session.abortTransaction();
    throw err;
  }
  ```

Transactions prevent partial failures that would otherwise leave half-created accounts or inconsistent financial state.

---

## Migration & Backfill Notes

1. \*\*Create new ``, ``, \*\*`` collections and indexes.
2. For each legacy mixed document, split into a `users` document (auth + common) and a role doc (artist or organizer) referencing `users._id`.
3. Move heavy arrays (media/galleries) into `portfolios`/`media` collection if present.
4. Backfill `users.cached` fields (`averageRating`, `totalReviews`, `slug`) from aggregates computed on `reviews` and `artists`.
5. Use transactions where possible for live migration; run reconciliation jobs to detect and correct drift.

---

## Operational & Scaling Considerations

- **Sharding**: consider sharding high-write collections (`messages`, `bookings`, `payments`) and shard `artists` by hashed `userId` or city-based keys depending on query patterns.
- **Change streams**: use them to keep `users.cached` aggregates in sync when `reviews`, `bookings`, or `payments` change.
- **Caching**: serve public profile pages with CDN/edge caches and use Redis for session/inbox counters.
- **TTL / Archival**: archive or TTL very old messages, logs, or inactive media entries.

---

## Why this model fits NETSA

- NETSA needs fast discovery, trustworthy profiles, heavy media and calendar features, and reliable booking/payment flows. The split `users` + role collections offers:
  - **Fast auth & listings** with `users` compact doc
  - **Flexible, scalable profiles** for artists and organizers
  - **Clear separation of concerns** for teams and access control

---

*Document created from the final TypeScript/Mongoose canvas schema for Netsa.*

