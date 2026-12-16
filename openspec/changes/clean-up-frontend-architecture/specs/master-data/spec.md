# Spec Delta

## Purpose

Lets staff pick parties, truck owners, trucks, drivers and places, or add new ones, without leaving the form they are filling in.

## ADDED Requirements

### Requirement: Saved items can be picked from a searchable list
The system SHALL offer saved parties, owners, trucks, drivers and places in a searchable list.

#### Scenario: Picked
- **WHEN** the user searches and picks an item
- **THEN** the field shows it

#### Scenario: Picked again
- **WHEN** the user picks the item that is already chosen
- **THEN** the field is cleared

### Requirement: Recent choices come first
The system SHALL show up to five recently used items above the rest when the list has more than five, taking items picked by hand before those on the latest bookings.

#### Scenario: Long list
- **WHEN** the user opens a list of more than five items after picking some
- **THEN** the latest picks are at the top under "Recently used" and are not repeated below

#### Scenario: Short list
- **WHEN** the list has five items or fewer
- **THEN** there is no separate recent section

### Requirement: New items can be added from the form
The system SHALL let users add a missing item in a popup, then choose it in the form without losing what was already typed.

#### Scenario: Added
- **WHEN** the user searches for a missing party, adds it and saves the popup
- **THEN** the party is saved and chosen, and the rest of the form is unchanged

#### Scenario: Truck with a new owner
- **WHEN** the user adds a truck whose owner is not saved yet
- **THEN** the owner can be added from the same popup

### Requirement: New items are checked
The system SHALL check new items for required details, the right format and duplicates before saving them.

#### Scenario: Required details missing
- **WHEN** a name or truck number is missing, or a truck has no owner
- **THEN** the item is not saved and the field shows a message

#### Scenario: Wrong format
- **WHEN** a GST number, PAN, phone number or truck number has the wrong format
- **THEN** the item is not saved and the field shows the right format

#### Scenario: Duplicate
- **WHEN** an item with the same name or number exists in any letter case
- **THEN** the item is not saved and the user is told it already exists

### Requirement: Materials are suggested from earlier bookings
The system SHALL suggest up to six materials from earlier bookings, most used first, and SHALL still accept any text.

#### Scenario: Completing a material
- **WHEN** the user types the start of an earlier material and presses Tab
- **THEN** the rest is filled in

#### Scenario: New material
- **WHEN** the user types a material that was never used
- **THEN** it is accepted as typed
