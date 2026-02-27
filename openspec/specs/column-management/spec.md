## MODIFIED Requirements

### Requirement: Column creation
The system SHALL allow workspace members to add new columns to a board via an inline "Add another list" placeholder at the end of the column row.

#### Scenario: Successful column creation
- **WHEN** a user clicks the "Add another list" placeholder, types a column name in the inline form, and confirms
- **THEN** a new column is created at the rightmost position of the board

#### Scenario: Column name validation
- **WHEN** a user submits an empty column name or one exceeding 100 characters
- **THEN** the system SHALL display a validation error and prevent submission

#### Scenario: Cancel inline creation
- **WHEN** a user presses Escape or clicks the cancel button on the inline column creation form
- **THEN** the form SHALL collapse back to the placeholder without creating a column

### Requirement: Column rename
The system SHALL allow workspace members to rename a column via the column contextual menu or by clicking the column title.

#### Scenario: Inline rename
- **WHEN** a user clicks the column title and edits it
- **THEN** the updated name is saved to the database on blur or Enter key press

#### Scenario: Rename from menu
- **WHEN** a user selects "Rename" from the column contextual menu
- **THEN** the column title becomes editable inline

### Requirement: Column header display
The system SHALL display a clean column header with the column title, card count, and a contextual menu button.

#### Scenario: Card count display
- **WHEN** a column contains cards
- **THEN** the column header SHALL display the number of cards in the column

#### Scenario: Contextual menu button
- **WHEN** a user views a column header
- **THEN** a "..." icon button SHALL be visible that opens the column actions menu

#### Scenario: Column actions menu
- **WHEN** a user clicks the "..." icon button on a column header
- **THEN** the system SHALL display a dropdown menu with actions: Rename, Move left, Move right, separator, Delete column

### Requirement: Column reordering
The system SHALL allow workspace members to reorder columns by dragging them horizontally.

#### Scenario: Drag to reorder
- **WHEN** a user drags a column to a new horizontal position
- **THEN** the column's `position` value is updated and the board reflects the new order for all connected clients

#### Scenario: Keyboard reorder
- **WHEN** a user uses keyboard controls (as provided by the kanban component) to move a column
- **THEN** the column's position is updated accordingly

#### Scenario: Reorder from menu
- **WHEN** a user selects "Move left" or "Move right" from the column actions menu
- **THEN** the column's position is swapped with its neighbor in the specified direction

### Requirement: Column deletion
The system SHALL allow workspace members to delete a column.

#### Scenario: Deletion with cards
- **WHEN** a user deletes a column that contains cards
- **THEN** all cards within the column are also deleted (cascade)

#### Scenario: Deletion confirmation
- **WHEN** a user initiates column deletion (from the column actions menu)
- **THEN** the system SHALL display a styled confirmation dialog (not a native browser dialog) before proceeding

### Requirement: Column position persistence
Column order SHALL be persisted using a fractional `position` field (float) so that reordering a single column does not require updating all sibling positions.

#### Scenario: Position on create
- **WHEN** a new column is created
- **THEN** it SHALL be assigned a `position` value greater than all existing columns in the board

#### Scenario: Position on reorder
- **WHEN** a column is moved between two existing columns
- **THEN** its position is set to the midpoint of the two neighbours' positions
