# PHASE 1 — Auth + Core Navigation + Landing & Register Screens (Zustand) (Detailed)

**Sprint Duration:** 14 days (2 weeks)
**Frontend:** React Native (Expo), TypeScript, Zustand for state management
**Backend:** Node.js (NestJS or Express), MongoDB (Mongoose), JWT

---

## 🧭 Overview
This phase implements the authentication foundation, app navigation, and first-touch screens (Landing, Register, Registration Forms) using **Zustand** instead of React Context. Zustand gives us simple, composable stores, small bundle impact, and easy persistence (via `zustand/middleware`). We'll centralize auth and session logic into a persistent store and keep UI/ephemeral state in separate smaller stores.

Key goals:
- Robust registration flow for **Artist** and **Organizer** roles
- OTP verification
- Token persistence and refresh using secure storage
- Small, testable, composable Zustand stores (slices)

---

## Architecture & Patterns (Zustand-focused)

### Store strategy
- **Auth store** (`useAuthStore`) — persistent (SecureStore) slice that holds tokens, user, login/register/logout, refresh logic, and status flags. Uses `zustand` + `zustand/middleware` persist wrapper with a custom storage adapter that proxies to `expo-secure-store`.
- **UI store(s)** (`useUiStore`, `useRegisterUiStore`) — transient UI-only state (modals, loading spinners, onboarding stepper). Not persisted.
- **Form store (optional)** (`useRegistrationStore`) — for multi-step registration data caching before submission. Helps save partial data while user moves between screens.
- **Selectors and hooks** — use selectors to minimize re-renders: `const token = useAuthStore(s => s.token)`

### Security & Persistence
- Use `expo-secure-store` via a small adapter to read/write persistent JSON for tokens. Persist only minimal sensitive data (accessToken TTL short, refreshToken stored if required).
- Optionally encrypt persisted payload (if needed later) or keep only session id and rely on refresh endpoint.

### TypeScript & Zod
- Zod schemas for input validation (Artist/Organizer). Use `react-hook-form` + `@hookform/resolvers/zod` for tight integration.

---

## 🔁 Day-by-Day Implementation Breakdown (Zustand version)

### **Day 1: Project Bootstrapping**
- Expo + TypeScript template.
- Install libs: `zustand`, `zustand/middleware`, `react-hook-form`, `zod`, `@hookform/resolvers/zod`, `axios`, `react-query` (or TanStack Query), `expo-secure-store`, `nativewind`/`tailwind-rn`, `lucide-react-native`.
- Folder structure:
  - `stores/` (zustand slices)
  - `screens/`, `components/`, `services/`, `hooks/`, `types/`, `routes/`
- Linting and Prettier setup.

### **Day 2–3: Navigation & Route Setup**
- Implement `AuthStack`, `AppStack`, and `ModalStack` with `react-navigation`.
- Add a small `AppEntry` wrapper that checks `useAuthStore` for `isHydrated` / `loading` before rendering stacks.
- Navigation guard pattern:
  - `const isLoggedIn = useAuthStore(s => !!s.accessToken)`
  - Conditionally render stacks or show loading skeleton.
- Deep linking placeholder config.

### **Day 4–5: UI - Static Screen Implementations**
- `LandingScreen` — hero banner (+ `landing-page.png`) and CTAs to Register or Login.
- `RegisterChoiceScreen` — choose Artist / Organizer.
- Keep components dumb — forms get state and actions from `useRegistrationStore` or `react-hook-form`.

### **Day 6–7: Artist Registration Form**
- Build form as per design (`artist-register.png`).
- Fields: First Name, Last Name, Email, Phone, DOB, Gender, Artist Type, Skills, Experience Level, City, Bio.
- Validation: `zod` schema. Hook into `react-hook-form` with `zodResolver`.
- On submit: write partial data to `useRegistrationStore` and call `/auth/register` via `authService`. Register endpoint returns OTP challenge token.
- After registration response, call `useAuthStore().setPendingOtpToken(token)` and navigate to OTP screen.

### **Day 8–9: Organizer Registration Form**
- Fields: Name, Email, Phone, Organization Name, Industry, Budget Range, City, Website, Bio.
- Validation with `zod`.
- Same flow: submit → store pending OTP token in `useAuthStore` → OTP verification.

### **Day 10: Zustand Auth Store Setup**
- Create `stores/authStore.ts` with slices and persist middleware. Example responsibilities:
  - state: `user`, `accessToken`, `refreshToken?`, `expiresAt`, `pendingOtpToken`, `isAuthLoading`, `isHydrated`.
  - actions: `register(payload)`, `verifyOtp(otp)`, `login(credentials)`, `logout()`, `refresh()`, `setUser()`.
  - helpers: `startAutoRefresh()` (setTimeout or background timer to refresh token), `clearAuth()`.
- Use a custom storage adapter for persistence:
```ts
// pseudo
import * as SecureStore from 'expo-secure-store'
const SecureStoreAdapter = {
  getItem: async (name)=> await SecureStore.getItemAsync(name),
  setItem: async (name, value)=> await SecureStore.setItemAsync(name, value),
  removeItem: async (name)=> await SecureStore.deleteItemAsync(name),
}
```
- Wrap with `persist` from `zustand/middleware` using adapter.

### **Day 11: Backend Auth Setup (Register API)**
- Scaffold backend (NestJS/Express). Mongoose models with discriminator pattern (User base + Artist / Organizer subdocs).
- Endpoint `POST /auth/register` validates request and returns a `pendingOtpToken` or similar. Store partial registration to DB if desired.
- Password hashing and input sanitation.

### **Day 12: OTP Handling**
- Backend: `POST /auth/verify-otp` that consumes `pendingOtpToken` + `otp` and returns `accessToken` + optional `refreshToken` + user.
- App: `VerifyOTPScreen` — 4-digit input, on submit call `authStore.verifyOtp(otp)`.
- On success, `authStore` stores tokens and user, triggers persistence, and navigation to app's home.

### **Day 13: Final Integration & API Binding**
- Bind `ArtistRegister` and `OrganizerRegister` to backend endpoints using `authService` helpers.
- Ensure `useAuthStore` updates state & persists tokens via SecureStore adapter.
- Implement loading states and toast notifications using `useUiStore`.

### **Day 14: QA & Acceptance Testing**
- Verify pixel alignment (within 4px) and all form validations.
- Test registration → OTP → login for both roles.
- Confirm persisted tokens load on cold app start and `isHydrated` flag is handled to avoid flicker.
- Confirm refresh works and logout clears SecureStore.

---

## ✅ Deliverables (Zustand)
- `useAuthStore` with persist wrapper (SecureStore adapter) and actions for register/login/verifyOtp/refresh/logout.
- `useRegistrationStore` (optional) to cache multi-step registration.
- `useUiStore` for UI state (toasts, modals, global loaders).
- Navigation: `AuthStack`, `AppStack`, `ModalStack` with stack guards driven by `useAuthStore` selectors.
- Backend endpoints: `/auth/register`, `/auth/verify-otp`, token management.
- Screens matching design assets: `landing-page.png`, `register-page.png`, `artist-register.png`, `organizer-register.png`.
- Unit tests for Zod schemas and key store actions (mocked SecureStore).

---

## 🧪 Testing Scope
- **Unit tests**:
  - Zod validation schemas for both roles.
  - `useAuthStore` actions: `login`, `logout`, `verifyOtp`, `refresh` (mock storage).
  - Persist adapter behavior (mock SecureStore interface).
- **Integration tests**:
  - Full registration flow (submit → OTP → token persisted → auto login).
- **Manual QA**:
  - Navigation flows and role-specific redirects.
  - Token lifecycle (set, refresh, clear).

---

## ⚠️ Risks & Mitigations
- **Sensitive data in storage**: Use `expo-secure-store` and persist only what's required. Rotate tokens often; minimize lifetime for access token.
- **Hydration flicker**: Add `isHydrated` flag to store and delay rendering of navigation stacks until hydrated.
- **Zustand re-renders**: Use selectors liberally and split stores into focused slices to avoid unnecessary updates.
- **OTP delivery delays**: Simulate OTP in dev; add graceful UI states (resend, cool-down timer).

---

## Implementation Notes & Code Starter Snippets
> These snippets are intentionally small and designed to be pasted into your `stores/` folder as a starting point.

**Auth store (starter)**

```ts
// stores/authStore.ts
import create from 'zustand'
import { persist } from 'zustand/middleware'
import * as SecureStore from 'expo-secure-store'

const secureStorage = {
  getItem: async (name: string) => await SecureStore.getItemAsync(name),
  setItem: async (name: string, value: string) => await SecureStore.setItemAsync(name, value),
  removeItem: async (name: string) => await SecureStore.deleteItemAsync(name),
}

type AuthState = {
  user: User | null
  accessToken: string | null
  pendingOtpToken?: string | null
  isHydrated: boolean
  isAuthLoading: boolean
  setPendingOtpToken: (t: string)=>void
  setAuth: (payload: {user: User; accessToken: string})=>void
  clearAuth: ()=>void
  // register / login / verifyOtp etc -> call APIs from services/authService
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      pendingOtpToken: null,
      isHydrated: false,
      isAuthLoading: false,
      setPendingOtpToken: (t) => set({ pendingOtpToken: t }),
      setAuth: (payload) => set({ user: payload.user, accessToken: payload.accessToken }),
      clearAuth: () => set({ user: null, accessToken: null }),
    }),
    {
      name: 'auth-storage',
      getStorage: () => secureStorage,
      onRehydrateStorage: () => (state) => {
        // set isHydrated when rehydration completes
        state && get().set({ isHydrated: true })
      }
    }
  )
)
```

**Using selector in App entry**

```tsx
const AppEntry = () => {
  const isHydrated = useAuthStore(s => s.isHydrated)
  const isLoggedIn = useAuthStore(s => !!s.accessToken)

  if (!isHydrated) return <SplashScreen />
  return isLoggedIn ? <AppStack /> : <AuthStack />
}
```

> Expand these snippets to include API calls, error handling, and token auto-refresh logic.

---

If you'd like, I can now:
- generate a **GitHub Project Board** for this sprint (columns & tickets),
- scaffold the **Zustand store files** for Day 1–3 (ready-to-paste code), or
- produce the **Zod validation schemas** for Artist and Organizer forms.

Tell me which of those you'd like created next and I'll add it to the canvas as another page or file.

