# Walkthrough - Gig Application Frontend Integration

I have integrated the backend Gig Application APIs into the mobile frontend. Organizers can now view and manage applications for their gigs within the "Applications" tab.

## Changes

### 1. Service Layer ([src/services/gigService.ts](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/services/gigService.ts))
-   Added [getGigApplications(gigId)](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-backend/gigs-service/src/controllers/gigController.ts#267-292): Fetches applications for a specific gig.
-   Added [updateApplicationStatus(applicationId, status)](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/services/gigService.ts#75-79): Updates the status of an application.

### 2. State Management ([src/hooks/useGigApplications.ts](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/hooks/useGigApplications.ts))
-   Created [useGigApplications](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/hooks/useGigApplications.ts#4-11): A React Query hook to manage fetching and caching of gig applications.
-   Created [useUpdateApplicationStatus](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/hooks/useGigApplications.ts#12-24): A mutation hook to handle status updates and invalidate the query to refresh the list automatically.

### 3. UI Components

#### [src/components/gigs/GigApplicationsList.tsx](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/components/gigs/GigApplicationsList.tsx)
-   **New Component**: Displays a list of applications.
-   **Features**:
    -   Displays Artist Snapshot (Name, Type, Rating, Profile Image).
    -   Colored Status Badges (Applied, Shortlisted, Hired, Rejected).
    -   Expandable "Cover Note" section.
    -   Action Buttons (Shortlist, Hire, Reject) to update status.
-   **Styling**: Matches NETSA Dark Theme.

#### [src/components/gigs/GigDetails.tsx](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/components/gigs/GigDetails.tsx)
-   Updated [renderTabContent](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/components/events/OrganizerEventDetails.tsx#86-125) to render `<GigApplicationsList />` when the active tab is "Applications" and the user is an organizer.

## Verification

### Manual Verification Steps
1.  **As an Organizer**:
    -   Navigate to a Gig you created.
    -   Tap "Review Applications" or select the "Applications" tab.
    -   Verify the list of applicants loads.
    -   Test expanding the Cover Note.
    -   Test changing status (e.g., click "Shortlist"). Verify the badge updates and the count in the stats overview (if cached/refreshed) changes.

2.  **As an Artist (Viewer)**:
    -   The "Applications" tab shows the generic description (or could be hidden/changed to "My Application" status in future iterations). The [GigApplicationsList](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/components/gigs/GigApplicationsList.tsx#10-168) is strictly guarded by `isOrganizer` prop.

### 4. Artist Application Flow
-   **Modal**: [GigApplyModal.tsx](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/components/gigs/GigApplyModal.tsx) handles the application form (cover note + portfolio links).
-   **Hook**: [useApplyToGig](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/hooks/useGigApplications.ts#25-38) sends the data to the backend.
-   **Integration**: The "Apply" button in [GigDetails.tsx](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-mobile/src/components/gigs/GigDetails.tsx) triggers the modal.

### 5. Backend: Cascade Delete
-   **Endpoint**: `DELETE /v1/gigs/:id`
-   **Logic**: Uses a MongoDB transaction to atomically delete:
    -   The [Gig](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-backend/gigs-service/src/models/Gig.ts#3-89) document.
    -   All [GigApplication](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-backend/gigs-service/src/models/GigApplication.ts#3-21) documents for that gig.
    -   The [GigStats](file:///Users/rohithutagonna/Documents/Rohit/NETSA/NETSA-React/netsa-backend/gigs-service/src/models/GigStats.ts#3-13) document.
    -   All `SavedGig` references.
-   **Benefit**: Ensures zero orphaned data when a gig is removed.
