# Spec Delta

## Purpose

Shows the owner how bookings, billing, freight and profit change over time, by company and by billing party.

## ADDED Requirements

### Requirement: Only the owner sees analytics
The system SHALL show analytics only to the owner login.

#### Scenario: Accountant opens analytics
- **WHEN** an accountant opens the analytics page
- **THEN** no figures are shown and they are told it is for the owner only

### Requirement: Figures can be shown for a period
The system SHALL show figures for all time, a week from Monday to Sunday, a month, a year, or chosen dates, starting with all time.

#### Scenario: Browsing
- **WHEN** the owner moves to the previous week, month or year
- **THEN** every figure on the page is for that period

#### Scenario: Future periods
- **WHEN** the next period has not started yet
- **THEN** the owner cannot move to it

#### Scenario: Dates the wrong way round
- **WHEN** the from date is after the to date
- **THEN** the range between the two dates is used

#### Scenario: Shared link
- **WHEN** the owner opens a saved link to a period
- **THEN** the page shows that same period

### Requirement: Empty periods lead to real bookings
The system SHALL avoid opening on an empty period when there are bookings elsewhere.

#### Scenario: Current period is empty
- **WHEN** the owner picks monthly and this month has no bookings
- **THEN** the latest month with bookings is shown and the page says so

#### Scenario: Empty period chosen
- **WHEN** the owner browses to a period with no bookings
- **THEN** they can jump to the latest bookings

### Requirement: Figures are compared with the period before
The system SHALL compare bookings, billed and profit with the period before, except for all time.

#### Scenario: Month on month
- **WHEN** billing rises from ₹100,000 last month to ₹112,000 this month
- **THEN** it shows a 12% rise against last month

#### Scenario: Chosen dates
- **WHEN** the owner picks a range of 30 days
- **THEN** it is compared with the 30 days before it

#### Scenario: Nothing to compare
- **WHEN** the period before has no figure
- **THEN** the page says there is nothing to compare

### Requirement: Billed and freight are charted
The system SHALL chart billed and freight by day for up to 14 days, by week for up to 93 days and by month beyond that, and SHALL offer the same figures as a table.

#### Scenario: Chart matches totals
- **WHEN** any period is shown
- **THEN** the points cover every day of it once and add up to the totals

#### Scenario: Table
- **WHEN** the owner switches to the table
- **THEN** it lists bookings, billed, freight and profit for each point, and a total

### Requirement: Figures are split by party and company
The system SHALL show the top five billing parties and the figures for each company in the period.

#### Scenario: Top parties
- **WHEN** more than five parties were billed
- **THEN** the five with the highest billing are listed, highest first
