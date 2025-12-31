# Project Folder Structure

This document outlines the current folder structure of the NETSA project.

## Root Directory
`NETSA-React/`
- **DOCS/**: Contains project documentation and specifications.
- **netsa-backend/**: Contains the backend microservices.
- **netsa-mobile/**: Contains the React Native mobile application (Expo).

## Backend Structure (`netsa-backend/`)
The backend is divided into microservices:

- **gigs-service/**: Manages gig-related functionality.
- **grow-service/**: Manages growth and analytics features.
- **users-service/**: Manages user authentication and profiles.
  - **src/**: Source code for the service.

## Mobile App Structure (`netsa-mobile/`)

The mobile app is built with Expo and React Native.

### `app/` (Expo Router)
Contains the file-based routing for the application.
- **(app)/**: Protected application routes (main interface).
- **(auth)/**: Authentication routes (login, register, landing).
- **(modals)/**: Modal screens.
- **_layout.tsx**: Root layout configuration.
- **index.tsx**: Entry point redirect.

### `src/` (Source Code)
Contains the core logic and reusable components.
- **components/**: Reusable UI components.
- **context/**: React Context definitions (e.g., AuthContext).
- **features/**: Feature-specific logic and components.
- **hooks/**: Custom React hooks.
- **lib/**: Third-party library configurations (e.g., axios).
- **schemas/**: Zod validation schemas.
- **screens/**: Screen components (if not directly in `app/`).
- **services/**: API service calls.
- **stores/**: State management stores (Zustand).
- **types/**: TypeScript type definitions.
- **utils/**: Utility functions.

### Configuration Files
- **AppEntry.tsx**: Entry point for the app.
- **_layout.tsx**: Root layout for Expo Router.
- **app.json**: Expo configuration.
- **babel.config.js**: Babel configuration.
- **metro.config.js**: Metro bundler configuration.
- **tailwind.config.js**: Tailwind CSS configuration.
- **tsconfig.json**: TypeScript configuration.


### Zustand-based stores (added)
Under netsa-mobile/src/ add the following:

- stores/
  - secureStorageAdapter.ts
  - authStore.ts
  - uiStore.ts
  - registerUiStore.ts
  - registrationStore.ts (optional)
- services/
  - authService.ts
- types/
  - index.ts
- schemas/
  - registrationSchemas.ts
