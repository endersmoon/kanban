## ADDED Requirements

### Requirement: Column creation
The system SHALL allow workspace members to add new columns to a board.

#### Scenario: Successful column creation
- **WHEN** a user enters a column name and confirms via the "Add column" control on the board
- **THEN** a new column is created at the rightmost position of the board

#### Scenario: Column name validation
- **WHEN** a user submits an empty column name or one exceeding 100 characters
- **THEN** the system SHALL display a validation error and prevent submission

### Requirement: Column rename
The system SHALL allow workspace members to rename a column inline.

#### Scenario: Inline rename
- **WHEN** a user clicks the column title and edits it
- **THEN** the updated name is saved to the database on blur or Enter key press

### Requirement: Column reordering
The system SHALL allow workspace members to reorder columns by dragging them horizontally.

#### Scenario: Drag to reorder
- **WHEN** a user drags a column to a new horizontal position
- **THEN** the column's `position` value is updated and the board reflects the new order for all connected clients

#### Scenario: Keyboard reorder
- **WHEN** a user uses keyboard controls (as provided by the kanban component) to move a column
- **THEN** the column's position is updated accordingly

### Requirement: Column deletion
The system SHALL allow workspace members to delete a column.

#### Scenario: Deletion with cards
- **WHEN** a user deletes a column that contains cards
- **THEN** all cards within the column are also deleted (cascade)

#### Scenario: Deletion confirmation
- **WHEN** a user initiates column deletion
- **THEN** the system SHALL require explicit confirmation before proceeding

### Requirement: Column position persistence
Column order SHALL be persisted using a fractional `position` field (float) so that reordering a single column does not require updating all sibling positions.

#### Scenario: Position on create
- **WHEN** a new column is created
- **THEN** it SHALL be assigned a `position` value greater than all existing columns in the board

#### Scenario: Position on reorder
- **WHEN** a column is moved between two existing columns
- **THEN** its position is set to the midpoint of the two neighbours' positions
