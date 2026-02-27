## ADDED Requirements

### Requirement: Persistent navigation bar
The system SHALL display a persistent top navigation bar on all authenticated pages.

#### Scenario: Navbar visible on dashboard
- **WHEN** an authenticated user views the dashboard
- **THEN** a top navigation bar SHALL be visible with the app logo, a "Boards" link, and a user menu

#### Scenario: Navbar visible on board page
- **WHEN** an authenticated user views a board
- **THEN** the same top navigation bar SHALL be visible, allowing navigation back to the dashboard without a dedicated "Back" link

#### Scenario: Navbar not visible on auth pages
- **WHEN** an unauthenticated user views the sign-in or sign-up page
- **THEN** the navigation bar SHALL NOT be rendered

### Requirement: User menu in navbar
The system SHALL display a user menu in the navigation bar showing the current user's identity and a sign-out action.

#### Scenario: User menu contents
- **WHEN** a user opens the user menu dropdown in the navbar
- **THEN** the system SHALL display the user's email and a "Sign out" option

#### Scenario: Sign out from navbar
- **WHEN** a user clicks "Sign out" in the navbar user menu
- **THEN** the session is destroyed and the user is redirected to the sign-in page

### Requirement: App logo in navbar
The system SHALL display an app logo or name in the left side of the navigation bar that links to the dashboard.

#### Scenario: Logo click navigates to dashboard
- **WHEN** a user clicks the app logo in the navbar
- **THEN** the system SHALL navigate to the dashboard page
