# GIG APPLY FLOW — APIs & MODELS (LOCKED)

This canvas documents **every backend model, API, state transition, rule, and edge case** involved in the **Gig Apply Flow** in NETSA.

It is derived strictly from:
- `netsa_schemas_backend_data_models.md`
- `(API)netsa_api_contracts_backend_interfaces.md`

This is the **single source of truth** for the Gig Application lifecycle.

---

## 1. PURPOSE OF GIG APPLY FLOW

The Gig Apply Flow enables:
- Artists to apply to gigs
- Organizers to review, shortlist, reject, or hire artists
- System to enforce rules (no duplicate apply, deadlines, max applications)
- Downstream triggers (stats, contracts, payments)

This flow is **transactional**, **auditable**, and **scale-safe**.

---

## 2. CORE COLLECTIONS INVOLVED

### 2.1 `gigs`
Source of truth for:
- Gig status
- Application rules
- Organizer ownership

Key fields used in apply flow:
- `_id`
- `organizerId`
- `status`
- `applicationDeadline`
- `maxApplications`

---

### 2.2 `gig_applications` (SEPARATE & INTENTIONAL)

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

**Why separate collection?**
- Hot writes (many applies)
- Prevent gig document bloat
- Enables fast organizer dashboards

**Critical Indexes:**
```js
db.gig_applications.createIndex({ gigId: 1 })
db.gig_applications.createIndex({ artistId: 1 })
db.gig_applications.createIndex({ status: 1 })
db.gig_applications.createIndex(
  { gigId: 1, artistId: 1 },
  { unique: true }
)
```

---

### 2.3 `gig_stats`

Used for analytics and sorting.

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

Updated **asynchronously** via workers.

---

## 3. APPLY API (ARTIST → SYSTEM)

### 3.1 Apply to Gig

**Endpoint**
```
POST /v1/gigs/:gigId/apply
```

**Auth**: Artist only

**Request Body**
```json
{
  "coverNote": "Why I am a good fit",
  "portfolioLinks": ["https://...", "https://..."]
}
```

---

### 3.2 Server-side Validation Rules (MANDATORY)

1. Gig must exist
2. Gig status must be `published`
3. `applicationDeadline` must not be crossed
4. Applications count < `maxApplications`
5. Artist must not already have applied (unique index)
6. Artist role must be `artist`

❌ Any failure → `400 / 403` error

---

### 3.3 Atomic Write Logic

```ts
startTransaction()

insert gig_applications
increment gig_stats.applications

commitTransaction()
```

If **any step fails → rollback**

---

### 3.4 Response

```json
{
  "meta": { "status": 201, "message": "Application submitted" },
  "data": {
    "applicationId": "...",
    "status": "applied"
  }
}
```

---

## 4. ORGANIZER VIEW — APPLICATIONS

### 4.1 List Applications for a Gig

**Endpoint**
```
GET /v1/organizers/me/gigs/:gigId/applications
```

**Auth**: Organizer (must own gig)

**Response**
```json
{
  "data": [
    {
      "applicationId": "...",
      "artistId": "...",
      "artistSnapshot": { "displayName": "A", "rating": 4.8 },
      "status": "applied",
      "appliedAt": "..."
    }
  ]
}
```

---

## 5. APPLICATION STATE MACHINE (CRITICAL)

Allowed transitions only:

```
applied → shortlisted
applied → rejected
shortlisted → hired
shortlisted → rejected
```

❌ Invalid transitions are blocked at API level

---

## 6. UPDATE APPLICATION STATUS (ORGANIZER)

### 6.1 Endpoint
```
PATCH /v1/applications/:applicationId/status
```

**Body**
```json
{ "status": "shortlisted" }
```

**Auth Rules**
- Organizer must own the gig
- Application must belong to that gig

---

### 6.2 Side Effects (IMPORTANT)

| New Status | Side Effects |
|----------|-------------|
| shortlisted | increment `gig_stats.shortlisted` |
| rejected | no contract possible |
| hired | trigger contract flow |

All side effects are **event-driven** (queue-based)

---

## 7. HIRED → CONTRACT FLOW (HANDOFF)

When application status becomes `hired`:

1. Lock application (no further changes)
2. Generate contract draft
3. Insert into `contracts` collection
4. Notify artist + organizer

```ts
contracts {
  gigId,
  organizerId,
  artistId,
  status: 'draft'
}
```

Gig Apply Flow **ENDS HERE**

---

## 8. ARTIST-SIDE APIS

### 8.1 My Applications

```
GET /v1/users/me/gig-applications
```

Returns all applications by artist with:
- gig snapshot
- status
- timestamps

---

## 9. FAILURE & EDGE CASES

- Gig expires after apply → application remains valid
- Organizer deletes gig → applications auto-marked `rejected`
- Artist account blocked → cannot apply
- Organizer blocked → cannot update statuses

---

## 10. SECURITY & AUTHORIZATION

- JWT required
- Role-based guards
- Ownership checks:

```ts
gig.organizerId === req.user.id
```

- Admin bypass via elevated middleware

---

## 11. PERFORMANCE & SCALE NOTES

- Hot writes isolated (`gig_applications`, `gig_stats`)
- All organizer dashboards are index-backed
- No joins required for read paths
- Safe for **1M+ users / 100K concurrent applies**

---

## 12. FLOW SUMMARY (ONE GLANCE)

```
Artist → POST /gigs/:id/apply
  → gig_applications (insert)
  → gig_stats (increment)

Organizer → GET applications
Organizer → PATCH status
  → shortlisted / rejected / hired

Hired → Contract Flow
```

---

## STATUS

✅ **LOCKED**

Any future change (eg. auditions, paid applies, auto-shortlist) must extend this canvas — not modify it.

