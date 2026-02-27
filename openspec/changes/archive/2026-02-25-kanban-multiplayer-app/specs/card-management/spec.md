## ADDED Requirements

### Requirement: Card creation
The system SHALL allow workspace members to create a new card within any column on a board.

#### Scenario: Successful card creation
- **WHEN** a user enters a card title and confirms via the "Add card" control in a column
- **THEN** a new card is created at the bottom of that column

#### Scenario: Title validation
- **WHEN** a user submits an empty card title or one exceeding 255 characters
- **THEN** the system SHALL display a validation error and prevent submission

### Requirement: Card detail view
The system SHALL allow users to open a card to view and edit its full details.

#### Scenario: Open card detail
- **WHEN** a user clicks a card on the board
- **THEN** the system SHALL display a card detail panel or modal showing title, description, due date, labels, and assigned members

### Requirement: Card editing
The system SHALL allow workspace members to edit a card's title, description, due date, and labels.

#### Scenario: Edit title
- **WHEN** a user edits the card title and saves
- **THEN** the updated title is persisted and reflected on the board

#### Scenario: Edit description
- **WHEN** a user edits the card description and saves
- **THEN** the updated description is persisted

#### Scenario: Set due date
- **WHEN** a user selects a due date via a date picker
- **THEN** the due date is stored on the card and displayed on the card tile on the board

#### Scenario: Clear due date
- **WHEN** a user removes the due date
- **THEN** the `due_date` field is set to null

### Requirement: Card labels
The system SHALL allow workspace members to add and remove labels on a card from the workspace's label set.

#### Scenario: Add label to card
- **WHEN** a user selects a label from the label picker on a card
- **THEN** a `card_labels` record is created and the label is shown on the card tile

#### Scenario: Remove label from card
- **WHEN** a user deselects a label on a card
- **THEN** the `card_labels` record is deleted and the label is removed from the card tile

### Requirement: Card drag-and-drop
The system SHALL allow workspace members to move cards between columns and reorder within a column via drag-and-drop (and keyboard).

#### Scenario: Move card to another column
- **WHEN** a user drags a card and drops it onto a different column
- **THEN** the card's `column_id` and `position` are updated and the card appears in the target column

#### Scenario: Reorder within column
- **WHEN** a user drags a card to a new position within the same column
- **THEN** the card's `position` is updated to reflect the new order

#### Scenario: Keyboard move
- **WHEN** a user uses keyboard controls to move a card (as provided by the kanban component)
- **THEN** the card's `column_id` and/or `position` are updated accordingly

### Requirement: Card position persistence
Card order SHALL be persisted using a fractional `position` field (float) per column.

#### Scenario: Position on create
- **WHEN** a new card is created
- **THEN** it SHALL be assigned a `position` greater than all existing cards in that column

#### Scenario: Position on move
- **WHEN** a card is moved between two existing cards
- **THEN** its position is set to the midpoint of the two neighbours' positions

### Requirement: Card deletion
The system SHALL allow workspace members to delete a card.

#### Scenario: Successful deletion
- **WHEN** a user confirms deletion of a card
- **THEN** the card and all related records (comments, member assignments, labels) are deleted

#### Scenario: Deletion confirmation
- **WHEN** a user initiates card deletion
- **THEN** the system SHALL require explicit confirmation before proceeding
