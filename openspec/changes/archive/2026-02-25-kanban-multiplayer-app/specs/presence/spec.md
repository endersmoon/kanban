## ADDED Requirements

### Requirement: Join presence channel on board open
The system SHALL join a Supabase Realtime presence channel for a board when a user opens that board.

#### Scenario: Presence join on mount
- **WHEN** a user navigates to a board
- **THEN** the client SHALL call `channel.track()` with the current user's id, name, and avatar on the board's presence channel

#### Scenario: Presence leave on unmount
- **WHEN** a user navigates away from a board
- **THEN** the client SHALL untrack from the presence channel so they are removed from other users' presence lists

### Requirement: Display active viewers
The system SHALL display the avatars or initials of all workspace members currently viewing the same board.

#### Scenario: Single other viewer
- **WHEN** one other user is viewing the same board
- **THEN** their avatar is shown in the board header presence indicator

#### Scenario: Multiple viewers
- **WHEN** multiple users are viewing the same board
- **THEN** up to 5 avatars are shown, with a "+N" overflow indicator for additional viewers

#### Scenario: Current user excluded
- **WHEN** the current user is in the presence list
- **THEN** their own avatar SHALL NOT be shown in the presence indicator (to avoid confusion)

### Requirement: Presence list updates in real time
The presence indicator SHALL update immediately when a user joins or leaves the board view.

#### Scenario: User joins
- **WHEN** another user opens the board
- **THEN** their avatar appears in the presence indicator of all existing viewers within the Realtime event delivery window

#### Scenario: User leaves
- **WHEN** another user closes the board or their connection drops
- **THEN** their avatar is removed from the presence indicator of remaining viewers

### Requirement: Presence channel isolation
Each board SHALL have its own isolated presence channel. Viewing board A SHALL NOT show presence information for board B.

#### Scenario: Channel isolation
- **WHEN** two users are viewing different boards
- **THEN** neither user's presence is visible to the other
