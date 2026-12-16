# Spec Delta

## Purpose

Records where a truck is during a trip and gives staff a tracking link for the driver. Sending the link is a demo for now.

## ADDED Requirements

### Requirement: Location updates can be recorded
The system SHALL let users record where a truck is, and SHALL show the five latest updates, newest first.

#### Scenario: Update added
- **WHEN** the user enters a place and saves
- **THEN** it appears at the top with the current date and time

#### Scenario: Empty place
- **WHEN** the user saves without a place
- **THEN** nothing is recorded and a message is shown

### Requirement: Tracking link can be copied
The system SHALL let users copy a tracking link for a booking.

#### Scenario: Copied
- **WHEN** the user presses the link button
- **THEN** the link for that booking is copied and the user is told

### Requirement: Driver link notice after saving a booking
The system SHALL show a notice about the driver's link when a booking is saved with a new driver, and every time it is saved for printing. No message is sent to the driver yet.

#### Scenario: Driver has a phone number
- **WHEN** such a booking is saved and the driver has a phone number
- **THEN** a "Tracking link sent" notice shows the driver, phone number and LR

#### Scenario: Driver has no phone number
- **WHEN** such a booking is saved and the driver has no phone number
- **THEN** the user is asked to add the number

#### Scenario: Driver unchanged
- **WHEN** a booking is saved without printing and the driver has not changed
- **THEN** no notice is shown

#### Scenario: Printing without a driver
- **WHEN** a booking is saved for printing and has no driver
- **THEN** the user is told to add one to send the link
