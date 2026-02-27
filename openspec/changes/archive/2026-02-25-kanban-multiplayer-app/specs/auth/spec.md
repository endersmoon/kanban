## ADDED Requirements

### Requirement: User sign-up
The system SHALL allow unauthenticated users to create a new account using an email address and password via Supabase Auth.

#### Scenario: Successful sign-up
- **WHEN** a user submits a valid email and password on the sign-up form
- **THEN** a new Supabase Auth user is created and the user is redirected to the onboarding/workspace setup screen

#### Scenario: Duplicate email
- **WHEN** a user attempts to sign up with an email already registered
- **THEN** the system SHALL display an error message stating the email is already in use

#### Scenario: Invalid password
- **WHEN** a user submits a password shorter than 8 characters
- **THEN** the system SHALL display a validation error before submitting to Supabase

### Requirement: User sign-in
The system SHALL allow registered users to sign in with their email and password.

#### Scenario: Successful sign-in
- **WHEN** a user submits valid credentials on the sign-in form
- **THEN** a Supabase session is established and the user is redirected to their workspace dashboard

#### Scenario: Invalid credentials
- **WHEN** a user submits an incorrect email or password
- **THEN** the system SHALL display a generic "Invalid email or password" error (no enumeration of which field is wrong)

#### Scenario: Persisted session
- **WHEN** a user closes and reopens the browser
- **THEN** the system SHALL restore their session automatically if the token has not expired

### Requirement: User sign-out
The system SHALL allow authenticated users to sign out, terminating their session.

#### Scenario: Successful sign-out
- **WHEN** a user clicks "Sign out"
- **THEN** the Supabase session is destroyed and the user is redirected to the sign-in page

### Requirement: Protected routes
The system SHALL prevent unauthenticated users from accessing any route other than sign-in and sign-up.

#### Scenario: Unauthenticated access attempt
- **WHEN** an unauthenticated user navigates to a protected route (e.g. `/dashboard`)
- **THEN** the system SHALL redirect them to the sign-in page

#### Scenario: Authenticated access
- **WHEN** an authenticated user navigates to a protected route
- **THEN** the system SHALL render the requested page without redirect

### Requirement: Auth state propagation
The system SHALL make the current user session available throughout the React component tree via a context provider.

#### Scenario: Session available in components
- **WHEN** any component within the authenticated layout renders
- **THEN** it SHALL be able to access the current `user` object and `session` from context without additional API calls
