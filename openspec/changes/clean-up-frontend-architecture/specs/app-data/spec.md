# Spec Delta

## Purpose

Keeps bookings and lists between visits in the same browser, and carries older saved data forward safely as the app changes.

## ADDED Requirements

### Requirement: Data is kept between visits
The system SHALL keep bookings, lists, the login and the company choice in the browser, and SHALL start with demo data on the first visit.

#### Scenario: First visit
- **WHEN** the app is opened in a browser with no saved data
- **THEN** the demo bookings are there after logging in

#### Scenario: Coming back
- **WHEN** the user adds a booking, closes the app and opens it again
- **THEN** the booking is there and they are still logged in

#### Scenario: Data saved before the clean-up
- **WHEN** a browser holds data saved by the version before this change
- **THEN** every booking, payment, deduction and list item is still there

### Requirement: Older saved data is upgraded
The system SHALL upgrade data saved by earlier versions without losing what the user added.

#### Scenario: Missing GST and PAN numbers
- **WHEN** the data is from version 1
- **THEN** parties without a GST number and owners without a PAN get placeholder ones, and existing numbers are kept

#### Scenario: Missing demo bookings
- **WHEN** the data is from before version 3
- **THEN** demo bookings and drivers not yet present are added, and the user's own bookings are kept

#### Scenario: Mistyped GST number
- **WHEN** the data is from before version 4 and Pee Key Enterprises still has the mistyped GST number
- **THEN** it is corrected, and a number the user changed is left alone

### Requirement: Demo data can be reset
The system SHALL let users put the demo data back while staying logged in.

#### Scenario: Reset
- **WHEN** the user resets the demo data
- **THEN** their changes are gone, the demo bookings are back and they are still logged in
