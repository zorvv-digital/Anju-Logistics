# Spec Delta

## Purpose

Defines what is billed, received, owed and earned on each trip, so that every screen and document shows the same figures.

## ADDED Requirements

### Requirement: Balance to collect from the billing party
The system SHALL work out the amount to collect as the bill less discount less receipts, and never below zero.

#### Scenario: Part paid
- **WHEN** a bill of ₹90,000 has a ₹900 discount and ₹50,000 received
- **THEN** ₹39,100 is left to collect

### Requirement: Balance to pay the truck owner
The system SHALL work out the amount due to the truck owner as freight less payments less deductions, and never below zero.

#### Scenario: Payment and deduction
- **WHEN** freight is ₹85,000 with ₹50,000 paid and ₹5,000 deducted
- **THEN** ₹30,000 is due to the owner

### Requirement: Profit on a trip
The system SHALL work out profit as the bill less discount less freight, plus owner deductions.

#### Scenario: Deduction adds to profit
- **WHEN** a ₹90,000 bill has ₹85,000 freight and a ₹5,000 deduction
- **THEN** the profit is ₹10,000

### Requirement: To-pay trips settle outside the company
The system SHALL treat a to-pay trip as fully settled, because the consignee pays the driver directly.

#### Scenario: Nothing due
- **WHEN** a trip is to-pay
- **THEN** nothing is left to collect, nothing is due to the owner and deductions do not count

#### Scenario: Payments not offered
- **WHEN** the user opens a to-pay trip
- **THEN** payments cannot be added and the reason is shown

### Requirement: Totals cover the chosen bookings
The system SHALL add up the same figures for any group of bookings, with the number of bookings and of trucks on the road.

#### Scenario: Home screen
- **WHEN** the home screen is opened
- **THEN** it shows the totals to collect and to pay and the trucks on the road for the chosen company

#### Scenario: Oldest bills first
- **WHEN** bills are unpaid
- **THEN** the home screen lists up to six of them, oldest first

### Requirement: Payments can be recorded on a booking
The system SHALL let users record any number of receipts and owner payments on a booking, up to the balance left.

#### Scenario: Payment added
- **WHEN** the user adds a payment within the balance
- **THEN** it is listed on the booking and the balance drops

#### Scenario: Payment not accepted
- **WHEN** the amount is zero, not a number or more than the balance, or there is no date
- **THEN** the payment is not saved and the user is told why

### Requirement: Removed payments can be put back
The system SHALL offer an undo after a payment or deduction is removed.

#### Scenario: Undo
- **WHEN** the user removes a payment or deduction and then presses Undo
- **THEN** it is back on the booking and the balance is as it was before
