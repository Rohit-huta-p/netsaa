# NETSA — API Contracts & Backend Interfaces

**Purpose:** This document defines the complete API contract structure, routing standards, DTO shapes, endpoint specs, error schemas, and access control policies across all key modules of NETSA, aligned with the most recent backend spec.

**Scope:**
- REST-first design with JSON payloads
- Auth via JWT + SecureStore client
- Role-based auth (artist, organizer, admin)
- MongoDB data models mapped to DTOs
- Field-level validation via Zod or class-validator
- API versioning via `/v1` prefix
- Response consistency using standard `meta + data + errors`

---

## Table of Contents

1. Global API Guidelines
2. Auth API (`/auth`)
3. User API (`/users`, `/artists`, `/organizers`)
4. Gig API (`/gigs`, `/gigs/:id/apply`, `/gigs/:id/save`)
5. Events API (stub for future)
6. Messaging API (`/connections`, `/conversations`, `/messages`)
7. Contracts & Payments API
8. Admin API
9. Error Schema & Status Codes
10. Security, Rate Limiting, Versioning

---

## 1. Global API Guidelines

- Base URL: `https://api.netsa.in/v1`
- Format: `application/json`
- Token: `Authorization: Bearer <token>` (JWT)
- Timezone: ISO 8601 UTC
- Rate Limit: 60 req/min/user (soft), 1000 req/day/user (hard)
- Pagination: `?page=1&pageSize=20` + `meta.total`, `meta.pages`
- All responses wrapped:
```json
{
  "meta": { "status": 200, "message": "OK" },
  "data": {...},
  "errors": []
}
```

---

## 2. Auth API

### POST `/auth/register`
- Creates a new user (artist or organizer)
- Request:
```json
{
  "email": "",
  "phoneNumber": "",
  "role": "artist",
  "password": "optional-if-SSO",
  "authProvider": "email"
}
```
- Response: `{ token, user }`

### POST `/auth/verify-otp`
- Validates phone/email OTP
- Request: `{ otp, userId }`

### POST `/auth/login`
- SSO or email+password
- Response: `{ token, refreshToken, user }`

### POST `/auth/refresh`
- Exchanges refresh token for new access

---

## 3. User API

### GET `/users/me`
- Returns profile (with role-based expanded data)

### PATCH `/users/me`
- Partial updates for base fields (`displayName`, `profileImageUrl`, `devices[]`)

### GET `/artists/:id`
- Public artist profile (from `artists` collection)

### PATCH `/artists/me`
- Authenticated update (bio, genres, specialities, stats)

### GET `/organizers/:id`
- Public view of an organizer

---

## 4. Gig API

### POST `/gigs`
- Organizer-only
- Creates a new gig. Payload follows updated schema with all normalized fields.

### GET `/gigs`
- Query support:
  - `?artistType=actor`
  - `?city=Delhi`
  - `?status=published`
  - `?featured=true`
  - Sorted by `publishedAt DESC`

### GET `/gigs/:id`
- Full details of a gig

### POST `/gigs/:id/apply`
- Artist-only
- Body: `{ coverNote, portfolioLinks[] }`

### POST `/gigs/:id/save`
- Bookmark/saves a gig

---

## 5. Events API

### POST `/events`
- Organizer-only
- Creates a new event entry with schedule, config, host, and pricing separation

### GET `/events`
- Public search for events
- Query params:
  - `?eventType=workshop`
  - `?city=Delhi`
  - `?status=published`
  - `?skillLevel=beginner`
  - `?isFeatured=true`

### GET `/events/:id`
- Returns full event detail

### PATCH `/events/:id`
- Organizer updates the event before publishing

### POST `/events/:id/publish`
- Moves event from draft to published

---

### POST `/ticket-types`
- Add ticket type to an event
- Request:
```json
{
  "eventId": "...",
  "name": "General",
  "price": 599,
  "currency": "INR",
  "capacity": 50,
  "salesStartAt": "...",
  "salesEndAt": "...",
  "isRefundable": true,
  "refundPolicyNotes": "Full refund until 24h prior"
}
```

### GET `/events/:id/ticket-types`
- Returns list of ticket types for given event

---

### POST `/events/:id/register`
- Allows user to register for event
- Request:
```json
{
  "ticketTypeId": "...",
  "quantity": 2
}
```
- Internally creates a reservation → payment → generates ticket(s)

### GET `/events/:id/registrations`
- Organizer-only
- Lists all registrations

### GET `/users/me/event-registrations`
- Lists events user has registered for

---

### POST `/events/:id/save`
- Saves or bookmarks an event for later

### GET `/events/:id/stats`
- Returns event analytics (views, saves, registrations)

---

## 6. Messaging / Connections API

### POST `/connections/request`
- `fromUserId`, `toUserId`
- Creates pending connection (LinkedIn-style)

### POST `/connections/:id/accept`
- Accepts request → unlocks chat

### GET `/conversations`
- List of accepted connections → thread previews

### POST `/messages`
- `{ toUserId, text }`

### GET `/messages/:conversationId`
- Paginated history of chat thread

---

## 7. Contracts & Payments API

### POST `/contracts/initiate`
- Organizer proposes gig with payment amount
- Contains agreement terms

### POST `/contracts/:id/accept`
- Artist agrees → goes to escrow if payment required

### POST `/payments/checkout`
- Stripe Checkout Session
- `{ amount, currency, userId, contractId }`

### POST `/payments/webhook`
- Stripe webhook listener

---

## 8. Admin API

- `/admin/users`
- `/admin/gigs`
- `/admin/payments`
- `/admin/flags`

Admin API uses stricter auth middleware and audit logs.

---

## 9. Error Schema
```json
{
  "meta": { "status": 400, "message": "Validation Error" },
  "data": null,
  "errors": [
    {
      "field": "email",
      "message": "Email already exists"
    }
  ]
}
```

---

## 10. Security + Versioning

- JWT + Redis blacklist on logout
- HTTPS only
- Helmet headers on all routes
- CORS policy: restricted by origin + role
- `/v1/` namespace

---

## 11. OpenAPI Spec & DTO Schemas

To support documentation, SDK generation, and integration, the following will be included:

### ✅ OpenAPI 3.1 Spec (Swagger-compatible)
- JSON and YAML spec files hosted via `/docs/openapi.json`
- Available for import into Swagger UI, Postman, or Insomnia
- Documented with:
  - Tags per module (`Auth`, `Users`, `Gigs`, `Events`, etc.)
  - All parameter types, request/response examples, error cases

### ✅ Zod Schema DTOs (Frontend + Backend shared)
- All payloads defined in `zod` for:
  - Auth (Register, Login, OTPVerify)
  - Users (UpdateProfile, Devices)
  - Gigs (CreateGig, ApplyToGig)
  - Events (CreateEvent, TicketType, Registration)
  - Messaging (SendMessage, ConnectionRequest)
  - Payments (CreateContract, CheckoutRequest)
- Auto-generated OpenAPI spec from `zod-to-openapi` or `zodios`

### Example DTO:
```ts
export const CreateEventSchema = z.object({
  title: z.string().min(5),
  description: z.string().max(2000),
  eventType: z.enum(['workshop', 'competition', 'meetup', 'showcase']),
  category: z.string(),
  organizerId: z.string().uuid(),
  schedule: z.object({
    startDate: z.string().datetime(),
    endDate: z.string().datetime(),
    totalDurationMinutes: z.number().int(),
    dayBreakdown: z.array(z.object({
      date: z.string().datetime(),
      durationMinutes: z.number(),
      notes: z.string().optional()
    }))
  }),
  location: z.object({
    type: z.enum(['physical', 'online', 'hybrid']),
    venueName: z.string().optional(),
    address: z.string().optional(),
    city: z.string(),
    state: z.string(),
    country: z.string(),
    meetingLink: z.string().url().optional()
  })
});
```

### Bonus: tRPC Integration (Optional)
- If using fullstack TypeScript, define procedures once and generate client + server interfaces

---

Let me know if you'd like Swagger UI embedded in-app, a GitHub-ready OpenAPI JSON export, or DTO scaffolding for a NestJS/Express project.

