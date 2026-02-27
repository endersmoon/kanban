## ADDED Requirements

### Requirement: Board background color persistence
The system SHALL store an optional background color for each board as a nullable `background_color` field in the `boards` table.

#### Scenario: Default background
- **WHEN** a board has no background color set (null)
- **THEN** the board page SHALL render with a neutral light gray background (`#f1f2f4`)

#### Scenario: Custom background color applied
- **WHEN** a board has a `background_color` value stored
- **THEN** the board page SHALL apply that color as the CSS background of the outermost board wrapper

### Requirement: Board background color selection
The system SHALL allow workspace members to select a background color for a board from a preset palette.

#### Scenario: Open color picker
- **WHEN** a user opens the board menu and selects "Change background"
- **THEN** the system SHALL display a popover with 9 preset color options

#### Scenario: Select a color
- **WHEN** a user clicks a color swatch in the picker
- **THEN** the board's `background_color` is updated in the database and the board background changes immediately

#### Scenario: Remove background color
- **WHEN** a user selects the "No color" / default option in the picker
- **THEN** the board's `background_color` is set to null and the board reverts to the default neutral background

### Requirement: Board background color on dashboard tiles
The system SHALL display each board's background color on its dashboard tile.

#### Scenario: Tile with background color
- **WHEN** a board has a `background_color` set
- **THEN** the dashboard tile for that board SHALL use that color as its background

#### Scenario: Tile without background color
- **WHEN** a board has no background color
- **THEN** the dashboard tile SHALL use a default gray background
