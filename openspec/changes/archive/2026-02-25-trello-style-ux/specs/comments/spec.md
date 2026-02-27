## ADDED Requirements

### Requirement: Comment count badge on card tile
The system SHALL display the number of comments on a card as a badge on the card tile on the board.

#### Scenario: Card with comments
- **WHEN** a card has one or more comments
- **THEN** the card tile SHALL display a comment icon with the comment count in the badge row

#### Scenario: Card without comments
- **WHEN** a card has no comments
- **THEN** no comment badge SHALL be displayed on the card tile
