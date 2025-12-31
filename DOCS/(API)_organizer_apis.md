# NETSA — API Contracts & Backend Interfaces

> **Update:** Organizer Dashboard support + MongoDB Indexes added

---

## 🔐 Organizer Dashboard APIs

These APIs allow an **Organizer** to manage and view **all content they have posted** (events, gigs, drafts, analytics) in a secure and scalable way.

---

### 5.x Organizer Dashboard APIs

### GET `/organizers/me/posts`

**Purpose:** Unified dashboard feed of everything the organizer has posted.

**Query Params**
- `type=all | event | gig`
- `status=draft | published | closed | cancelled`
- `page`, `pageSize`

**Response (summary)**
```json
{
  "data": {
    "events": [{ "id": "eventId", "title": "Dance Workshop", "status": "published" }],
    "gigs": [{ "id": "gigId", "title": "Stage Performer", "status": "open" }]
  }
}
```

---

### GET `/organizers/me/events`
Returns all events created by the organizer (draft + published).

### GET `/organizers/me/events/:id`
Full management view of a single event (tickets, stats, permissions).

### GET `/organizers/me/events/:id/registrations`
Lists all registrations for an event.

---

### GET `/organizers/me/gigs`
Returns all gigs posted by the organizer.

### GET `/organizers/me/gigs/:id/applications`
Lists all applications for a gig.

---

### GET `/organizers/me/stats`
High-level analytics for organizer dashboard cards.

```json
{
  "data": {
    "totalEvents": 6,
    "totalGigs": 9,
    "totalRegistrations": 214,
    "totalApplications": 87
  }
}
```

---

## 🗂 MongoDB Indexes (Critical for Scale)

These indexes are **mandatory** to keep organizer dashboards fast as NETSA scales.

### 📌 Events Collection
```js
// Organizer dashboard queries
db.events.createIndex({ organizerId: 1, status: 1, startDate: -1 })

// Public discovery
db.events.createIndex({ status: 1, eventType: 1, city: 1, startDate: 1 })

// Featured events
db.events.createIndex({ isFeatured: 1, startDate: -1 })
```

---

### 📌 Gigs Collection
```js
// Organizer-owned gigs
db.gigs.createIndex({ organizerId: 1, status: 1, createdAt: -1 })

// Public search
db.gigs.createIndex({ status: 1, city: 1, artistType: 1 })
```

---

### 📌 Event Registrations
```js
db.event_registrations.createIndex({ eventId: 1 })
db.event_registrations.createIndex({ userId: 1 })
db.event_registrations.createIndex({ eventId: 1, createdAt: -1 })
```

---

### 📌 Gig Applications
```js
db.gig_applications.createIndex({ gigId: 1 })
db.gig_applications.createIndex({ artistId: 1 })
db.gig_applications.createIndex({ gigId: 1, status: 1 })
```

---

## 🔒 Authorization Rule (Enforced Globally)
```ts
resource.organizerId === req.user.id
```

Admin users bypass via elevated role middleware.

---

## ✅ Why This Matters
- O(1) dashboard queries
- Clean separation: **Public vs Owner APIs**
- Mobile-friendly single-call dashboards
- Future-ready for courses, shows, auditions

---

**Status:** Organizer Dashboard APIs + Indexes LOCKED ✔️
