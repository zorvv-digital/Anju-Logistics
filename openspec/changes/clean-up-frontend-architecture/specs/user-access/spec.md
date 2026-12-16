# Spec Delta

## Purpose

Controls who can use the app and what they see. The logins are for the demo only and are not secure until there is a backend.

## ADDED Requirements

### Requirement: Login is needed
The system SHALL ask for a username and PIN before showing any page.

#### Scenario: Not logged in
- **WHEN** someone who is not logged in opens any page
- **THEN** they are taken to the login page

#### Scenario: Right details
- **WHEN** the username, in any letter case, and the PIN are right
- **THEN** the home page opens

#### Scenario: Wrong details
- **WHEN** the username or PIN is wrong or empty
- **THEN** they stay on the login page with a message

#### Scenario: Log out
- **WHEN** the user logs out
- **THEN** the login page is shown

### Requirement: Profit is only for the owner
The system SHALL hide profit, margin and analytics from the accountant.

#### Scenario: Accountant
- **WHEN** an accountant uses the home page, a booking or the booking form
- **THEN** no profit or margin is shown and the menu has no analytics

#### Scenario: Owner
- **WHEN** the owner uses the same pages
- **THEN** profit and margin are shown and the menu has analytics

### Requirement: Company switch
The system SHALL let users see Logistics, Roadways or both, and SHALL remember the choice.

#### Scenario: One company
- **WHEN** the user picks Roadways
- **THEN** home, bookings, analytics and the sheet view show only Roadways
