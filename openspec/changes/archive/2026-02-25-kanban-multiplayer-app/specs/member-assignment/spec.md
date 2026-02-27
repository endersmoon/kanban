## ADDED Requirements

### Requirement: Assign member to card
The system SHALL allow workspace members to assign one or more workspace members to a card.

#### Scenario: Successful assignment
- **WHEN** a user selects a workspace member from the assignee picker on a card
- **THEN** a `card_members` record is created and the assigned member's avatar is shown on the card tile

#### Scenario: Assign self
- **WHEN** a user selects themselves as an assignee
- **THEN** the system SHALL treat this identically to assigning any other member

#### Scenario: Duplicate assignment prevented
- **WHEN** a user attempts to assign a member who is already assigned to the card
- **THEN** the system SHALL ignore the action (no duplicate `card_members` record is created)

### Requirement: Unassign member from card
The system SHALL allow workspace members to remove an assignee from a card.

#### Scenario: Successful unassignment
- **WHEN** a user deselects an assigned member in the assignee picker
- **THEN** the `card_members` record is deleted and the member's avatar is removed from the card tile

### Requirement: Assignee display on card tile
The system SHALL display assignee avatars (or initials) on the card tile on the board for cards that have at least one assignee.

#### Scenario: Single assignee display
- **WHEN** a card has one assignee
- **THEN** their avatar or initials are shown on the card tile

#### Scenario: Multiple assignees display
- **WHEN** a card has multiple assignees
- **THEN** up to 3 avatars are shown stacked, with a "+N" indicator if there are more than 3

### Requirement: Assignee picker shows workspace members only
The assignee picker SHALL only show users who are members of the current workspace.

#### Scenario: Picker contents
- **WHEN** a user opens the assignee picker on a card
- **THEN** only workspace members are listed as options
