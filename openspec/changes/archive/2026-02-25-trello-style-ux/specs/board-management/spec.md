## MODIFIED Requirements

### Requirement: Board creation
The system SHALL allow any workspace member to create a new board within their workspace via a creation dialog.

#### Scenario: Successful board creation
- **WHEN** a user opens the "Create board" dialog, enters a valid board name, optionally selects a background color, and confirms
- **THEN** a new board record is created in the database with the current user as `created_by` and optional `background_color`, and the user is navigated to the new board

#### Scenario: Board name validation
- **WHEN** a user submits an empty board name or one exceeding 100 characters
- **THEN** the system SHALL display a validation error and prevent submission

#### Scenario: Open creation dialog
- **WHEN** a user clicks the "Create new board" tile on the dashboard
- **THEN** the system SHALL display a Dialog with a name input and an optional background color picker

### Requirement: Board listing
The system SHALL display all boards belonging to the user's workspace on the dashboard as a grid of colored tiles.

#### Scenario: Dashboard board grid
- **WHEN** an authenticated workspace member views the dashboard
- **THEN** the system SHALL display all boards in the workspace as tile cards in a responsive grid, each showing the board name over its background color

#### Scenario: Empty state
- **WHEN** no boards exist in the workspace
- **THEN** the system SHALL display an empty state prompt to create the first board

#### Scenario: Create board tile
- **WHEN** a user views the board grid
- **THEN** a "Create new board" tile SHALL be displayed as the last item in the grid

### Requirement: Board navigation
The system SHALL allow users to navigate to a board by clicking its tile from the dashboard.

#### Scenario: Board tile click
- **WHEN** a user clicks a board tile on the dashboard
- **THEN** the system SHALL navigate to the board view at `/boards/:boardId`

### Requirement: Board header
The system SHALL display a board header with an inline-editable board name, presence avatars, and a board menu.

#### Scenario: Inline board name editing
- **WHEN** a user clicks the board name in the board header
- **THEN** the name becomes an editable input; saving on blur or Enter updates the board name in the database

#### Scenario: Board menu
- **WHEN** a user clicks the board menu button in the header
- **THEN** a dropdown menu SHALL appear with actions including "Change background" and "Delete board"

### Requirement: Board rename
The system SHALL allow workspace members to rename a board inline from the board header.

#### Scenario: Successful rename
- **WHEN** a user edits the board name in the header and confirms
- **THEN** the board name is updated in the database and reflected immediately in the UI

### Requirement: Board deletion
The system SHALL allow workspace members to delete a board.

#### Scenario: Successful deletion
- **WHEN** a user confirms deletion of a board
- **THEN** the board and all its columns, cards, comments, and related records are deleted and the user is redirected to the dashboard

#### Scenario: Deletion confirmation
- **WHEN** a user initiates board deletion (from the board menu)
- **THEN** the system SHALL display a styled confirmation dialog (not a native browser dialog) before deleting

### Requirement: Board full-viewport layout
The system SHALL render the board page as a full-viewport, edge-to-edge layout with no max-width constraints or border wrapper.

#### Scenario: Full viewport rendering
- **WHEN** a user navigates to a board
- **THEN** the board SHALL fill the entire viewport below the global navigation bar, with columns scrolling horizontally
