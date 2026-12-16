# Spec Delta

## Purpose

Shows bookings in the same columns as the client's own Excel sheet and lets them download it to share.

## ADDED Requirements

### Requirement: Sheet view matches the client's Excel
The system SHALL list bookings for the chosen company, oldest first, in the client's column names and order.

#### Scenario: Rows
- **WHEN** the sheet view is opened
- **THEN** each booking is one row with its parties, route, bill, receipts, balances, truck, owner, driver and status

#### Scenario: To-pay trip
- **WHEN** a booking is to-pay
- **THEN** its Paid column reads "TOPAY"

### Requirement: Bookings can be downloaded as Excel
The system SHALL download the bookings of the chosen company as an Excel file with the same columns as the sheet view.

#### Scenario: Download
- **WHEN** the user presses Download Excel
- **THEN** a file named with the chosen company and today's date is downloaded

#### Scenario: No bookings
- **WHEN** there are no bookings
- **THEN** the download button is disabled
