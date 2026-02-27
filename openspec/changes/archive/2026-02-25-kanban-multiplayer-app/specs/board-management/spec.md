## ADDED Requirements

### Requirement: Board creation
The system SHALL allow any workspace member to create a new board within their workspace.

#### Scenario: Successful board creation
- **WHEN** a user submits a valid board name via the "New Board" form
- **THEN** a new board record is created in the database with the current user as `created_by` and the user is navigated to the new board

#### Scenario: Board name validation
- **WHEN** a user submits an empty board name or one exceeding 100 characters
- **THEN** the system SHALL display a validation error and prevent submission

### Requirement: Board listing
The system SHALL display all boards belonging to the user's workspace on the dashboard.

#### Scenario: Dashboard board list
- **WHEN** an authenticated workspace member views the dashboard
- **THEN** the system SHALL display all boards in the workspace, ordered by most recently created

#### Scenario: Empty state
- **WHEN** no boards exist in the workspace
- **THEN** the system SHALL display an empty state prompt to create the first board

### Requirement: Board navigation
The system SHALL allow users to navigate to a board by clicking it from the dashboard.

#### Scenario: Board click
- **WHEN** a user clicks a board from the dashboard
- **THEN** the system SHALL navigate to the board view at `/boards/:boardId`

### Requirement: Board rename
The system SHALL allow workspace members to rename a board.

#### Scenario: Successful rename
- **WHEN** a user edits the board name and confirms
- **THEN** the board name is updated in the database and reflected immediately in the UI

### Requirement: Board deletion
The system SHALL allow workspace members to delete a board.

#### Scenario: Successful deletion
- **WHEN** a user confirms deletion of a board
- **THEN** the board and all its columns, cards, comments, and related records are deleted and the user is redirected to the dashboard

#### Scenario: Deletion confirmation
- **WHEN** a user initiates board deletion
- **THEN** the system SHALL require explicit confirmation (e.g. a confirmation dialog) before deleting
