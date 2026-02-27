## MODIFIED Requirements

### Requirement: Card creation
The system SHALL allow workspace members to create a new card within any column on a board using an inline multi-line textarea.

#### Scenario: Successful card creation
- **WHEN** a user clicks "Add a card" in a column footer, types a title in the textarea, and presses Enter
- **THEN** a new card is created at the bottom of that column and the textarea is cleared for another entry

#### Scenario: Title validation
- **WHEN** a user submits an empty card title or one exceeding 255 characters
- **THEN** the system SHALL display a validation error and prevent submission

#### Scenario: Multi-line input
- **WHEN** a user presses Shift+Enter in the card creation textarea
- **THEN** a newline SHALL be inserted in the title without submitting

#### Scenario: Cancel creation
- **WHEN** a user presses Escape or clicks a cancel button while the card creation textarea is open
- **THEN** the textarea SHALL close without creating a card

### Requirement: Card detail view
The system SHALL allow users to open a card in a centered modal overlay to view and edit its full details.

#### Scenario: Open card detail
- **WHEN** a user clicks a card on the board
- **THEN** the system SHALL display a centered modal overlay (Dialog) showing title, description, due date, labels, assigned members, and comments

#### Scenario: Card detail URL routing
- **WHEN** a card detail modal is open
- **THEN** the browser URL SHALL update to `/boards/:boardId/cards/:cardId`

#### Scenario: Direct navigation to card
- **WHEN** a user navigates directly to `/boards/:boardId/cards/:cardId`
- **THEN** the board SHALL load with the card detail modal already open for that card

#### Scenario: Close card detail via backdrop
- **WHEN** a user clicks the backdrop area outside the card detail modal
- **THEN** the modal SHALL close and the URL SHALL revert to `/boards/:boardId`

#### Scenario: Close card detail via Escape
- **WHEN** a user presses Escape while the card detail modal is open
- **THEN** the modal SHALL close and the URL SHALL revert to `/boards/:boardId`

#### Scenario: Close card detail via close button
- **WHEN** a user clicks the close button (X) on the card detail modal
- **THEN** the modal SHALL close and the URL SHALL revert to `/boards/:boardId`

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

### Requirement: Card tile display
The system SHALL display card tiles on the board with compact, Trello-style density.

#### Scenario: Label bars on card tile
- **WHEN** a card has labels assigned
- **THEN** the system SHALL display colored rectangular bars (not text pills) at the top of the card tile

#### Scenario: Badge row on card tile
- **WHEN** a card has a non-empty description
- **THEN** the system SHALL display a description indicator icon in the badge row

#### Scenario: Due date badge
- **WHEN** a card has a due date set
- **THEN** the due date SHALL be displayed as a small chip in the badge row, highlighted in red if overdue

#### Scenario: Assignee avatars on card tile
- **WHEN** a card has assigned members
- **THEN** the system SHALL display assignee avatar initials in the bottom-right corner of the card tile, max 3 with "+N" overflow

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
- **THEN** the system SHALL display a styled confirmation dialog (not a native browser dialog) before proceeding
