## ADDED Requirements

### Requirement: Workspace creation on first sign-up
The system SHALL prompt a newly registered user to create a workspace immediately after sign-up.

#### Scenario: First-time workspace setup
- **WHEN** a new user completes sign-up and has no workspace
- **THEN** the system SHALL display a workspace creation form before showing the dashboard

#### Scenario: Workspace name validation
- **WHEN** a user submits a workspace name that is empty or longer than 100 characters
- **THEN** the system SHALL display a validation error and prevent submission

### Requirement: Workspace membership
The system SHALL associate each user with a workspace via a membership record with a role of `owner` or `member`.

#### Scenario: Creator becomes owner
- **WHEN** a user creates a workspace
- **THEN** a `workspace_members` record SHALL be created with `role = 'owner'` for that user

#### Scenario: Access scoping
- **WHEN** a user is not a member of a workspace
- **THEN** they SHALL NOT be able to view, create, or modify any boards or cards within that workspace (enforced by RLS)

### Requirement: Member invitation via link
The system SHALL allow a workspace owner to generate an invite link that grants membership to anyone who visits it while authenticated.

#### Scenario: Invite link generation
- **WHEN** a workspace owner opens the workspace settings and clicks "Invite members"
- **THEN** the system SHALL display a shareable invite link

#### Scenario: Accepting an invite
- **WHEN** an authenticated user visits a valid invite link
- **THEN** a `workspace_members` record SHALL be created with `role = 'member'` and the user is redirected to the workspace dashboard

#### Scenario: Already a member
- **WHEN** an already-member user visits an invite link
- **THEN** the system SHALL redirect them to the dashboard without creating a duplicate membership record

### Requirement: Member list view
The system SHALL allow workspace members to view all other members of their workspace.

#### Scenario: Member list display
- **WHEN** a user views workspace settings
- **THEN** the system SHALL display a list of all workspace members with their name/email and role

### Requirement: Workspace data access via RLS
All workspace data (boards, columns, cards, comments) SHALL be readable and writable only by workspace members, enforced at the database level via Row-Level Security.

#### Scenario: RLS blocks non-members
- **WHEN** a non-member user's client attempts a direct Supabase query on a workspace's board
- **THEN** the query SHALL return zero rows (RLS filters them out)
