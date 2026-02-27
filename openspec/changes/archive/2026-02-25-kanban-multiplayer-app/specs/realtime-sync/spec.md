## ADDED Requirements

### Requirement: Real-time board subscription
The system SHALL subscribe to Supabase Realtime `postgres_changes` events for the active board when a user opens a board view.

#### Scenario: Subscribe on mount
- **WHEN** a user navigates to a board
- **THEN** the client SHALL establish a Realtime subscription for INSERT, UPDATE, and DELETE events on `columns` and `cards` filtered to the current `board_id`

#### Scenario: Unsubscribe on unmount
- **WHEN** a user navigates away from a board
- **THEN** the Realtime subscription SHALL be removed to avoid memory leaks and unnecessary connections

### Requirement: Live column updates
The system SHALL reflect column changes made by other users on the active board without requiring a page refresh.

#### Scenario: Remote column add
- **WHEN** another user adds a column to the same board
- **THEN** the column appears in the current user's board view within the Realtime event delivery window (typically < 1 second)

#### Scenario: Remote column rename
- **WHEN** another user renames a column
- **THEN** the updated name is reflected for all connected users

#### Scenario: Remote column delete
- **WHEN** another user deletes a column
- **THEN** the column and its cards are removed from the board for all connected users

### Requirement: Live card updates
The system SHALL reflect card changes made by other users on the active board without requiring a page refresh.

#### Scenario: Remote card add
- **WHEN** another user creates a card in any column on the board
- **THEN** the card appears in the correct column for all connected users

#### Scenario: Remote card move
- **WHEN** another user moves a card to a different column or position
- **THEN** the card's new position is reflected for all connected users

#### Scenario: Remote card update
- **WHEN** another user edits a card's title, description, due date, or labels
- **THEN** the updated values are reflected for all connected users

#### Scenario: Remote card delete
- **WHEN** another user deletes a card
- **THEN** the card is removed from all connected users' board views

### Requirement: Cache invalidation on Realtime event
The system SHALL use Realtime events to trigger TanStack Query cache invalidation, ensuring the UI re-fetches fresh data after a remote change.

#### Scenario: Invalidation on change event
- **WHEN** a `postgres_changes` event is received for a board
- **THEN** the relevant TanStack Query query key is invalidated, triggering a background refetch

### Requirement: Realtime connection resilience
The system SHALL handle Realtime connection drops gracefully.

#### Scenario: Reconnect after disconnect
- **WHEN** the Realtime WebSocket connection is lost and re-established
- **THEN** the client SHALL re-subscribe to the board channel and invalidate the board query to fetch any missed changes
