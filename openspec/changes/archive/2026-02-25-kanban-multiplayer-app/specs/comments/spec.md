## ADDED Requirements

### Requirement: Add comment to card
The system SHALL allow workspace members to add a text comment to any card.

#### Scenario: Successful comment creation
- **WHEN** a user types a comment and submits it on the card detail view
- **THEN** a `card_comments` record is created and the comment appears in the card's comment thread

#### Scenario: Empty comment prevented
- **WHEN** a user attempts to submit an empty comment
- **THEN** the system SHALL prevent submission and display a validation message

### Requirement: Comment thread display
The system SHALL display all comments on a card in chronological order (oldest first) within the card detail view.

#### Scenario: Comment list
- **WHEN** a user opens a card detail view that has comments
- **THEN** all comments are displayed in ascending order of `created_at`, showing author name/avatar and timestamp

#### Scenario: No comments empty state
- **WHEN** a card has no comments
- **THEN** the system SHALL display an empty state message in the comments section

### Requirement: Edit own comment
The system SHALL allow a user to edit a comment they authored.

#### Scenario: Successful edit
- **WHEN** a user edits their own comment and saves
- **THEN** the comment body is updated in the database and an "edited" indicator is shown

#### Scenario: Cannot edit others' comments
- **WHEN** a user views a comment authored by another user
- **THEN** the edit option SHALL NOT be visible or accessible

### Requirement: Delete own comment
The system SHALL allow a user to delete a comment they authored.

#### Scenario: Successful deletion
- **WHEN** a user confirms deletion of their own comment
- **THEN** the `card_comments` record is deleted and removed from the thread

#### Scenario: Cannot delete others' comments
- **WHEN** a user views a comment authored by another user
- **THEN** the delete option SHALL NOT be visible or accessible
