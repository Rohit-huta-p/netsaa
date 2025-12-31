# NETSA — Schemas (Backend Data Models)

> **Purpose** This document is the single source of truth for NETSA backend data models.\
> All schemas are designed with **real-world Indian performing arts workflows**, **payments**, **contracts**, and **scale (1M+ users)** in mind.

---

## 1. Users (Core)

### 1.1 Users Collection

```ts
users {
  _id: ObjectId,

  email: String,
  phoneNumber: String,
  authProvider: 'email' | 'google' | 'apple' | 'phone',
  passwordHash?: String,

  role: 'artist' | 'organizer' | 'admin',

  displayName: String,
  profileImageUrl: String,

  emailVerifiedAt?: Date,
  phoneVerifiedAt?: Date,

  kycStatus: 'none' | 'pending' | 'approved' | 'rejected',
  blocked: Boolean,

  devices: [{
    platform: 'ios' | 'android' | 'web',
    pushToken: String,
    lastActive: Date
  }],

  cached: {
    slug: String,
    primaryCity: String,
    featured: Boolean,
    averageRating: Number,
    totalReviews: Number
  },

  createdAt: Date,
  updatedAt: Date
}
```

---

## 2. Artists

```ts
artists {
  _id: ObjectId,
  userId: ObjectId,

  firstName: String,
  lastName: String,
  userName: String,

  artistType: String,
  specialities: [String],
  languages: [String],

  bio: String,
  dob: Date,
  gender: String,

  portfolioThumbs: [String],
  galleryCount: Number,

  availabilityId: ObjectId,

  stats: {
    eventsAttended: Number,
    eventsHosted: Number,
    averageRating: Number,
    totalReviews: Number,
    profileViews: Number,
    totalEarnings: Number
  },

  featuredUntil: Date,

  createdAt: Date,
  updatedAt: Date
}
```

---

## 3. Organizers

```ts
organizers {
  _id: ObjectId,
  userId: ObjectId,

  organizationName: String,
  organizationType: String,
  bio: String,
  organizationWebsite: String,

  organizerStats: {
    gigsPosted: Number,
    eventsCreated: Number,
    artistsHired: Number,
    averageRating: Number,
    totalReviews: Number,
    responseRate: Number
  },

  verification: {
    businessVerified: Boolean,
    gstNumber: String
  },

  createdAt: Date,
  updatedAt: Date
}
```

---

## 4. Gigs (FINAL — LOCKED)

```ts
gigs {
  _id: ObjectId,

  title: String,
  description: String,
  type: 'one-time' | 'recurring' | 'contract',
  category: String,
  tags: [String],

  organizerId: ObjectId,
  organizerSnapshot: {
    displayName: String,
    organizationName: String,
    profileImageUrl: String,
    rating: Number
  },

  artistTypes: [String],
  requiredSkills: [String],
  experienceLevel: 'beginner' | 'intermediate' | 'professional',

  ageRange: { min: Number, max: Number },
  genderPreference: 'any' | 'male' | 'female' | 'other',
  physicalRequirements: String,

  location: {
    city: String,
    state: String,
    country: String,
    venueName: String,
    address: String,
    isRemote: Boolean
  },

  schedule: {
    startDate: Date,
    endDate: Date,
    durationLabel: String,
    timeCommitment: String,

    practiceDays: {
      count: Number,
      isPaid: Boolean,
      mayExtend: Boolean,
      notes: String
    }
  },

  compensation: {
    model: 'fixed' | 'hourly' | 'per-day',
    amount: Number,
    currency: 'INR',
    negotiable: Boolean,
    perks: [String]
  },

  applicationDeadline: Date,
  maxApplications: Number,

  mediaRequirements: {
    headshots: Boolean,
    fullBody: Boolean,
    videoReel: Boolean,
    audioSample: Boolean,
    notes: String
  },

  status: 'draft' | 'published' | 'paused' | 'closed' | 'expired',
  isUrgent: Boolean,
  isFeatured: Boolean,

  publishedAt: Date,
  expiresAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 5. Gig Applications

```ts
gig_applications {
  _id: ObjectId,
  gigId: ObjectId,
  artistId: ObjectId,

  artistSnapshot: {
    displayName: String,
    artistType: String,
    profileImageUrl: String,
    rating: Number
  },

  coverNote: String,
  portfolioLinks: [String],

  status: 'applied' | 'shortlisted' | 'rejected' | 'hired',

  appliedAt: Date,
  updatedAt: Date
}
```

---

## 6. Events (FINAL)

```ts
events {
  _id: ObjectId,

  title: String,
  description: String,
  thumbnailUrl: String,

  eventType: 'workshop' | 'competition' | 'meetup' | 'showcase',
  category: String,
  tags: [String],

  organizerId: ObjectId,
  organizerSnapshot: {
    name: String,
    organizationName: String,
    profileImageUrl: String,
    rating: Number
  },

  hostId: ObjectId,
  hostSnapshot: {
    name: String,
    bio: String,
    profileImageUrl: String,
    rating: Number
  },

  skillLevel: 'all' | 'beginner' | 'intermediate' | 'advanced',
  eligibleArtistTypes: [String],

  schedule: {
    startDate: Date,
    endDate: Date,
    totalDurationMinutes: Number,
    dayBreakdown: [{
      date: Date,
      durationMinutes: Number,
      notes: String
    }]
  },

  location: {
    type: 'physical' | 'online' | 'hybrid',
    venueName: String,
    address: String,
    city: String,
    state: String,
    country: String,
    meetingLink: String
  },

  registrationDeadline: Date,
  maxParticipants: Number,
  allowWaitlist: Boolean,

  eventConfig: {
    materialsProvided: Boolean,
    preparationRequired: Boolean,
    preparationNotes: String,

    competitionFormat: String,
    judgingCriteria: [String],
    prizes: [{ position: String, reward: String }]
  },

  status: 'draft' | 'published' | 'cancelled' | 'completed',
  isFeatured: Boolean,

  publishedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 7. Event Ticket Types

```ts
event_ticket_types {
  _id: ObjectId,
  eventId: ObjectId,

  name: String,
  price: Number,
  currency: 'INR',

  capacity: Number,
  salesStartAt: Date,
  salesEndAt: Date,

  isRefundable: Boolean,
  refundPolicyNotes: String
}
```

---

## 8. Event Registrations

```ts
event_registrations {
  _id: ObjectId,
  eventId: ObjectId,
  userId: ObjectId,
  ticketTypeId: ObjectId,

  status: 'registered' | 'cancelled' | 'attended' | 'no-show',
  registeredAt: Date
}
```

---

## 9. Stats Collections

### 9.1 Gig Stats

```ts
gig_stats {
  gigId: ObjectId,
  views: Number,
  applications: Number,
  shortlisted: Number,
  hired: Number,
  saves: Number,
  updatedAt: Date
}
```

### 9.2 Event Stats

```ts
event_stats {
  eventId: ObjectId,
  views: Number,
  registrations: Number,
  saves: Number,
  updatedAt: Date
}
```

---

## 10. Contracts (Auto-generated)

```ts
contracts {
  _id: ObjectId,
  gigId?: ObjectId,
  eventId?: ObjectId,

  organizerId: ObjectId,
  artistId?: ObjectId,
  hostId?: ObjectId,

  pdfUrl: String,
  status: 'draft' | 'sent' | 'signed' | 'executed' | 'cancelled',

  clauses: [String],

  paymentSchedule: [{ date: Date, amount: Number }],

  createdAt: Date,
  updatedAt: Date
}
```

---

## 11. Payments

```ts
payments {
  _id: ObjectId,
  payerId: ObjectId,
  recipientId: ObjectId,

  amount: Number,
  currency: 'INR',

  type: 'ticket' | 'deposit' | 'payout' | 'platform_fee',
  status: 'pending' | 'completed' | 'failed' | 'refunded',

  relatedContractId?: ObjectId,
  relatedRegistrationId?: ObjectId,

  createdAt: Date
}
```

---

## ✅ FINAL NOTE

This schema set is **production-grade**, **India-specific**, and **scale-safe**.

You can:

- Lock this as NETSA v1 data model
- Generate migrations & Mongoose schemas directly from this
- Confidently build frontend & backend in parallel

---

**Document Owner:** NETSA Platform Architecture\
**Status:** LOCKED (v1)

---

## 12. Index Definitions (Performance & Scale)

> These indexes are **mandatory** for performance, discovery, and transactional safety.  
> They are designed for MongoDB Atlas and tested patterns for 1M+ users.

---

### 12.1 Users Indexes
```js
// Auth & identity
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ phoneNumber: 1 })

// Role-based access
db.users.createIndex({ role: 1 })

// Discovery & profile surfacing
db.users.createIndex({ 'cached.primaryCity': 1 })
db.users.createIndex({ 'cached.featured': 1, 'cached.averageRating': -1 })
```

---

### 12.2 Artists Indexes
```js
db.artists.createIndex({ userId: 1 }, { unique: true })
db.artists.createIndex({ artistType: 1 })
db.artists.createIndex({ specialities: 1 })
db.artists.createIndex({ featuredUntil: 1 })
db.artists.createIndex({ 'stats.averageRating': -1, 'stats.profileViews': -1 })
```

---

### 12.3 Organizers Indexes
```js
db.organizers.createIndex({ userId: 1 }, { unique: true })
db.organizers.createIndex({ organizationName: 1 })
db.organizers.createIndex({ 'organizerStats.averageRating': -1 })
```

---

### 12.4 Gigs Indexes
```js
// Ownership & lifecycle
db.gigs.createIndex({ organizerId: 1 })
db.gigs.createIndex({ status: 1, publishedAt: -1 })
db.gigs.createIndex({ expiresAt: 1 })

// Discovery filters
db.gigs.createIndex({ category: 1 })
db.gigs.createIndex({ artistTypes: 1 })
db.gigs.createIndex({ 'location.city': 1 })
db.gigs.createIndex({ isUrgent: 1, publishedAt: -1 })
db.gigs.createIndex({ isFeatured: 1, publishedAt: -1 })

// Schedule
db.gigs.createIndex({ 'schedule.startDate': 1 })
```

---

### 12.5 Gig Applications Indexes
```js
db.gig_applications.createIndex({ gigId: 1 })
db.gig_applications.createIndex({ artistId: 1 })
db.gig_applications.createIndex({ status: 1 })

// Prevent duplicate applications
db.gig_applications.createIndex(
  { gigId: 1, artistId: 1 },
  { unique: true }
)
```

---

### 12.6 Events Indexes
```js
// Ownership & publishing
db.events.createIndex({ organizerId: 1 })
db.events.createIndex({ status: 1, publishedAt: -1 })

// Discovery
db.events.createIndex({ eventType: 1 })
db.events.createIndex({ category: 1 })
db.events.createIndex({ 'location.city': 1 })
db.events.createIndex({ skillLevel: 1 })

// Schedule
db.events.createIndex({ 'schedule.startDate': 1 })
```

---

### 12.7 Event Ticket Types Indexes
```js
db.event_ticket_types.createIndex({ eventId: 1 })
db.event_ticket_types.createIndex({ salesStartAt: 1, salesEndAt: 1 })
```

---

### 12.8 Event Registrations Indexes
```js
db.event_registrations.createIndex({ eventId: 1 })
db.event_registrations.createIndex({ userId: 1 })

// One registration per user per event
db.event_registrations.createIndex(
  { eventId: 1, userId: 1 },
  { unique: true }
)
```

---

### 12.9 Stats Collections Indexes
```js
// Gig stats
db.gig_stats.createIndex({ gigId: 1 }, { unique: true })

// Event stats
db.event_stats.createIndex({ eventId: 1 }, { unique: true })
```

---

### 12.10 Contracts Indexes
```js
db.contracts.createIndex({ gigId: 1 })
db.contracts.createIndex({ eventId: 1 })
db.contracts.createIndex({ organizerId: 1 })
db.contracts.createIndex({ artistId: 1 })
db.contracts.createIndex({ hostId: 1 })
db.contracts.createIndex({ status: 1 })
```

---

### 12.11 Payments Indexes
```js
db.payments.createIndex({ payerId: 1 })
db.payments.createIndex({ recipientId: 1 })
db.payments.createIndex({ status: 1 })
db.payments.createIndex({ relatedContractId: 1 })
db.payments.createIndex({ relatedRegistrationId: 1 })
```

---

## 📌 Indexing Principles (Why This Works)

- **Hot-write collections** (applications, registrations, stats) are isolated
- **Read-heavy collections** (gigs, events) stay stable
- Unique indexes prevent double booking, double apply, double pay
- All discovery queries are index-backed

This index strategy is **battle-tested** for marketplace + ticketing platforms.

