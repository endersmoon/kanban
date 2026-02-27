## ADDED Requirements

### Requirement: Sign-in redirects to originating route
After a successful sign-in, the application SHALL redirect the user to the route they originally attempted to visit (`location.state.from`). If no originating route is stored, the user SHALL be redirected to `/dashboard`.

#### Scenario: Unauthenticated user follows invite link then signs in
- **WHEN** an unauthenticated user navigates to `/invite/:token`
- **THEN** `ProtectedRoute` redirects them to `/sign-in` with `state.from = /invite/:token`
- **WHEN** the user successfully signs in
- **THEN** the application redirects them to `/invite/:token`

#### Scenario: Sign-in without originating route
- **WHEN** a user navigates directly to `/sign-in` (no `state.from` present)
- **WHEN** the user successfully signs in
- **THEN** the application redirects them to `/dashboard`

### Requirement: Sign-up redirects to originating route
After a successful sign-up, the application SHALL redirect the user to `location.state.from` if present. If no originating route is stored, the user SHALL be redirected to `/onboarding`.

#### Scenario: Unauthenticated user follows invite link then signs up
- **WHEN** an unauthenticated user navigates to `/invite/:token`
- **THEN** `ProtectedRoute` redirects them to `/sign-in` with `state.from = /invite/:token`
- **WHEN** the user navigates to `/sign-up` and successfully creates an account
- **THEN** the application redirects them to `/invite/:token`

#### Scenario: Sign-up without originating route
- **WHEN** a user navigates directly to `/sign-up` (no `state.from` present)
- **WHEN** the user successfully signs up
- **THEN** the application redirects them to `/onboarding`

### Requirement: Invite acceptance fires exactly once per page load
The `InvitePage` SHALL call `acceptInvite` at most once per mount, regardless of React re-renders or mutation state changes.

#### Scenario: Invite accepted without re-triggering on state change
- **WHEN** an authenticated user lands on `/invite/:token`
- **THEN** `acceptInvite` is called exactly once
- **WHEN** the mutation transitions from pending to success
- **THEN** `acceptInvite` is NOT called again

#### Scenario: Invite accepted then redirected to dashboard
- **WHEN** `acceptInvite` succeeds
- **THEN** the user is redirected to `/dashboard`

#### Scenario: Missing token shows error
- **WHEN** a user navigates to `/invite/` with no token in the URL
- **THEN** an "Invalid invite link" message is displayed
- **THEN** `acceptInvite` is NOT called
