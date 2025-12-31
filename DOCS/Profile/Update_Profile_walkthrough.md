# Profile Update & Refactoring Walkthrough

I have implemented the backend infrastructure for updating user profiles and refactored the data models to eliminate redundancy.

## Backend Changes

### Schema Updates
- **[User.ts](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-backend/users-service/src/models/User.ts)**: Added comprehensive profile fields:
    - `bio`, `location`
    - `skills`, `experience`
    - `artistType`, `instagramHandle`
    - Physical attributes: [age](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/stores/authStore.ts#49-70), `gender`, `height`, `skinTone`

### Model Refactoring
- **[Artist.ts](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-backend/users-service/src/models/Artist.ts)**: Removed fields now present in [User](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/types/index.ts#2-25): `bio`, `firstName`, `lastName`, `gender`, `dob` (using [age](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/stores/authStore.ts#49-70) in User), `artistType`.
- **[Organizer.ts](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-backend/users-service/src/models/Organizer.ts)**: Removed `bio`.

### API Routes
- **[routes/auth.ts](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-backend/users-service/src/routes/auth.ts)**: Added `PATCH /auth/me` endpoint.
- **[controllers/auth.ts](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-backend/users-service/src/controllers/auth.ts)**: Implemented [updateMe](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-backend/users-service/src/controllers/auth.ts#183-232) controller to handle secure profile updates.

## Frontend Integration

### Type Definitions
- **[types/index.ts](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/types/index.ts)**: Synced [User](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/types/index.ts#2-25) type with new backend schema.

### Service Layer
- **[authService.ts](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/services/authService.ts)**: Added [updateProfile](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/services/authService.ts#68-74) method.

### UI Implementation
- **[profile/index.tsx](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/app/(app)/profile/index.tsx)**: 
    - Implemented [handleSaveProfile](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/app/%28app%29/profile/index.tsx#506-535) with:
        - Mapping `fullName` to API `displayName`.
        - Calling `authService.updateProfile`.
        - Optimistic updates to `useAuthStore`.
        - Error handling.
