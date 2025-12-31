# NETSA — Search System Design (LinkedIn-style)

> **Perspective:** 15+ years system design
>
> **Goal:** Build a production-grade, LinkedIn-equivalent search system for NETSA that is scalable (1M+ users), relevance-first, permission-aware, and evolvable.

---

## 1. Core Design Principles (Non‑Negotiable)

LinkedIn-level search is defined by **architecture and ranking discipline**, not UI.

**Principles:**

1. Multi-entity (vertical) search — *not a single index*
2. Vertical-specific ranking logic
3. Query understanding before execution
4. Permission-aware results (never bypass business rules)
5. Incremental sophistication (MVP → intelligent)

---

## 2. Search Architecture (High-Level)

```
Client (Web / React Native)
   ↓
Search API Gateway
   ↓
Search Orchestrator
   ↓
┌─────────────────────────────────────────┐
│ Search Engine (Atlas Search / Elastic)  │
│  - People (Artists + Organizers)        │
│  - Gigs                                 │
│  - Events                               │
└─────────────────────────────────────────┘
   ↓
Result Enrichment Layer
   ↓
Response Composer
```

**Key Insight:** Search is a **read-optimized subsystem**, not part of your core CRUD services.

---

## 3. Vertical (Tab‑Specific) Search APIs

Each tab has:

- Its **own endpoint**
- Its **own filters**
- Its **own pagination**
- Its **own ranking logic**

### 3.1 APIs

```http
GET /search/people?q=dance&page=1
GET /search/gigs?q=dance&city=Bangalore&page=1
GET /search/events?q=dance&eventType=workshop&page=1
```

> This mirrors LinkedIn’s **People / Jobs / Events** tab separation.

---

## 4. Unified Search Entry (Top Search Bar)

```http
GET /search/preview?q=dance
```

### Purpose

- Used **while typing**
- Returns top results per vertical
- Fast (< 200ms)

### Example Response

```json
{
  "people": [...top 5],
  "gigs": [...top 5],
  "events": [...top 5]
}
```

---

## 5. Query Understanding (LinkedIn Trick)

Before executing search, **classify the query**.

### 5.1 Intent Classification

| Query                  | Dominant Intent |
| ---------------------- | --------------- |
| "bharatanatyam dancer" | People-heavy    |
| "actor needed"         | Gigs-heavy      |
| "dance workshop"       | Events-heavy    |
| "john from bangalore"  | People          |

### 5.2 How Classification Works

**Phase 1 (Rule-based):**

- Keyword dictionaries (dancer, workshop, needed, hiring)
- Role/entity hints

**Phase 2 (Later):**

- Past user clicks
- Role-based bias (artist vs organizer)

**Why this matters:**

- Allows **subtle re-ranking** of preview sections
- No UI changes required

---

## 6. Ranking Strategy (Most Critical Layer)

Each vertical has **independent scoring logic**.

### 6.1 People (Artists / Organizers) Ranking

```
Score =
  Name match * 3.0
+ Speciality / ArtistType match * 2.0
+ Rating * 1.5
+ Featured boost
+ Profile completeness
```

Signals:

- Text relevance
- Social proof
- Quality

---

### 6.2 Gigs Ranking

```
Score =
  Title match * 3.0
+ ArtistType match * 2.0
+ City match * 1.5
+ Freshness decay
+ Urgent / Featured boost
```

Freshness is **decay-based**, not hard sorting.

---

### 6.3 Events Ranking

```
Score =
  Title match * 3.0
+ EventType match * 2.0
+ Upcoming-soon boost
+ Registration velocity
```

This prevents old but popular events from dominating.

---

## 7. Filters & Facets (Per Vertical)

### People Filters

- Artist Type
- Languages
- Rating
- City

### Gigs Filters

- Artist Type
- City
- Compensation Range
- Experience Level

### Events Filters

- Event Type
- Skill Level
- Date Range
- City

> Filters are executed **inside the search engine**, not post-query.

---

## 8. Permissions & Visibility (Often Missed)

Search must **reuse business rules**, never bypass them.

### People

- Blocked users excluded
- Privacy settings respected

### Gigs

- `status = published`
- `expiresAt > now`

### Events

- `status = published`
- Registration not closed (optional)

This logic already exists — search must enforce it.

---

## 9. Result Enrichment Layer

Search engine returns:

- IDs
- Scores

Then:

1. Fetch full documents from MongoDB
2. Attach:
   - Saved status
   - Applied status
   - Connection status

**Why:**

- Keeps indexes lean
- Prevents re-indexing on UI-only changes

---

## 10. Caching & Performance Strategy

### 10.1 Caching Layers

**Edge / CDN**

- Empty queries
- Trending searches

**Redis**

- `/search/preview?q=...`
- Popular queries

**Client (React Query)**

- Cache TTL: \~30s

---

### 10.2 SLO Targets

| Metric          | Target  |
| --------------- | ------- |
| Search p95      | < 250ms |
| Preview p95     | < 200ms |
| Index freshness | < 5s    |

---

## 11. Frontend Flow (Exact UX Contract)

**While typing**

- Debounce: 250ms
- Call `/search/preview`

**Tap a tab (People / Gigs / Events)**

- Switch to tab-specific API
- Same query, new ranking + filters

**Tap a result**

- Navigate to profile / gig / event detail

This is **exactly LinkedIn’s search contract**.

---

## 12. Phase-wise Rollout Plan

### Phase 1 — MVP (Recommended Start)

- Atlas Search
- Preview + tab APIs
- Basic ranking
- Redis caching

### Phase 2 — Growth

- Autocomplete suggestions
- Search history
- Trending searches

### Phase 3 — Intelligence

- Personalized ranking
- "People you may know"
- Semantic / LLM-assisted search

---

## 13. Final Architectural Verdict

This design:

- Matches LinkedIn’s real production patterns
- Aligns fully with NETSA schemas & APIs
- Scales safely to 1M+ users
- Allows ranking sophistication without rewrites

**This is the correct long-term foundation.**

---

## 14. Search Analytics & Feedback Loop (LinkedIn Secret Sauce)

Search quality improves only if the system **observes user behavior and learns from it**. This layer is mandatory for long-term relevance.

### 14.1 Search Analytics Collection (Schema)

```ts
search_analytics {
  _id: ObjectId,

  userId?: ObjectId,              // null for anonymous users
  sessionId: String,              // client-generated

  query: String,
  normalizedQuery: String,        // lowercase, stemmed

  intent: 'people' | 'gigs' | 'events' | 'mixed',
  activeTab: 'people' | 'gigs' | 'events' | 'preview',

  filtersApplied: Object,         // city, artistType, etc.

  resultsShown: [{
    entityId: ObjectId,
    entityType: 'artist' | 'organizer' | 'gig' | 'event',
    rank: Number,
    score: Number
  }],

  clickedResult?: {
    entityId: ObjectId,
    entityType: 'artist' | 'organizer' | 'gig' | 'event',
    rank: Number
  },

  action: 'impression' | 'click' | 'apply' | 'save' | 'register',

  latencyMs: Number,
  createdAt: Date
}
```

---

### 14.2 What We Track (Minimum Viable Signals)

| Signal        | Why It Matters               |
| ------------- | ---------------------------- |
| Query text    | Popularity & intent modeling |
| Active tab    | Vertical relevance           |
| Result rank   | Ranking quality              |
| Click-through | Relevance feedback           |
| Apply / Save  | Strong intent signal         |
| Latency       | SLO enforcement              |

---

### 14.3 Analytics Write Strategy

- **Fire-and-forget** async writes
- Batched via queue (BullMQ / Kafka-style)
- Never block search response

Search must stay fast even if analytics fail.

---

### 14.4 How Analytics Feeds Back Into Ranking

**Phase 2 Uses:**

- Boost results with higher CTR
- Detect bad ranking (high impressions, low clicks)
- Improve preview ordering

**Phase 3 Uses:**

- Personalized ranking
- "People you may know"
- Query → intent ML models

---

### 14.5 Privacy & Safety

- PII-minimal (no raw personal data)
- Aggregated for ranking
- GDPR-style deletion supported via `userId`

---

### 14.6 Why This Is Non-Optional

Without analytics:

- Ranking stagnates
- Search quality degrades
- Business insight is lost

LinkedIn, Google, Airbnb all treat **search analytics as first-class data**.

This completes the full LinkedIn-grade search architecture for NETSA.

