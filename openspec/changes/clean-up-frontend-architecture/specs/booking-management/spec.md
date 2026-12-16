# Spec Delta

## Purpose

Lets staff create, edit, find and progress bookings (lorry receipts, or LRs) for Anju Logistics and Anju Roadways.

## ADDED Requirements

### Requirement: LR numbers run separately per company
The system SHALL suggest the next LR number for the chosen company, which is one more than that company's highest number.

#### Scenario: Company already has bookings
- **WHEN** a new booking is started for a company whose highest LR number is 889
- **THEN** the LR number is filled in as 890

#### Scenario: Company has no bookings
- **WHEN** a new booking is started for a company with no bookings
- **THEN** the LR number is 1 for Logistics and 3001 for Roadways

#### Scenario: Company changed on a new booking
- **WHEN** the user switches company on a new booking
- **THEN** the LR number changes to the next number for that company

#### Scenario: Company on an existing booking
- **WHEN** the user edits a saved booking
- **THEN** the company cannot be changed

### Requirement: Booking details are checked before saving
The system SHALL refuse to save a booking with missing or wrong details, and SHALL show a message beside each field that needs fixing.

#### Scenario: Required details missing
- **WHEN** the user saves without a date, consignor, consignee, starting place, destination or material
- **THEN** nothing is saved and each missing field shows a message

#### Scenario: LR number not valid
- **WHEN** the LR number is empty, zero, negative or not a whole number
- **THEN** the LR number field shows an error

#### Scenario: LR number already used
- **WHEN** the LR number belongs to another booking of the same company
- **THEN** the user is told it already exists

#### Scenario: Same number in the other company
- **WHEN** the LR number is used only by the other company
- **THEN** the number is accepted

#### Scenario: Same consignor and consignee
- **WHEN** the consignor and consignee are the same party
- **THEN** the consignee field shows an error

### Requirement: Booking amounts are checked before saving
The system SHALL refuse amounts that are not valid or are more than what is left to pay.

#### Scenario: Not an amount
- **WHEN** any amount is negative or is not a number
- **THEN** that field asks for an amount in rupees

#### Scenario: New booking without a bill amount
- **WHEN** a new booking has no bill amount
- **THEN** the bill amount field shows an error

#### Scenario: Existing booking with a zero bill
- **WHEN** a saved booking with a zero bill, billed under another LR, is edited
- **THEN** the zero bill amount is accepted

#### Scenario: Discount above the bill
- **WHEN** the discount is more than the bill amount
- **THEN** the discount field shows an error

#### Scenario: Receipt above the balance
- **WHEN** the new receipt is more than the bill less discount and earlier receipts
- **THEN** the receipt field shows how much is left to collect

#### Scenario: Owner payment above the balance
- **WHEN** the new owner payment is more than the freight less earlier payments and deductions
- **THEN** the payment field shows how much is due to the owner

#### Scenario: Freight or owner payment without a truck
- **WHEN** freight or an owner payment is entered and no truck is chosen
- **THEN** the user is asked to choose the truck

### Requirement: Billing party can be the consignor, the consignee or another party
The system SHALL bill the consignor, the consignee, or a separately chosen party. New bookings SHALL start with the consignee.

#### Scenario: Another party pays
- **WHEN** the user picks another billing party and chooses who it is
- **THEN** the bill is made out to that party

#### Scenario: Another party not chosen
- **WHEN** the user picks another billing party but does not choose one
- **THEN** saving is refused and the user is asked to choose the billing party

### Requirement: Billing party GST is remembered
The system SHALL fill in the saved GST number of the billing party, and SHALL save a new or corrected number back to that party when the booking is saved.

#### Scenario: Billing party changes
- **WHEN** the billing party changes
- **THEN** the GST field shows the new party's saved number, or is empty if there is none

#### Scenario: GST entered for the first time
- **WHEN** a valid GST number is typed for a party without one and the booking is saved
- **THEN** it fills in by itself the next time that party is billed

#### Scenario: Wrong GST typed
- **WHEN** the user types a GST number in the wrong format
- **THEN** saving is refused with a message showing the right format

#### Scenario: Wrong GST already on file
- **WHEN** the party's saved GST number has the wrong format and the user has not changed it
- **THEN** the booking can still be saved

### Requirement: Editing a booking keeps its history
The system SHALL keep a booking's earlier receipts, owner payments, owner deductions, status, dates and locations when it is edited. Amounts entered while editing SHALL be added as new entries.

#### Scenario: Saved with no changes
- **WHEN** a booking with receipts, owner payments and deductions is opened for editing and saved unchanged
- **THEN** all of them remain and the balances stay the same

#### Scenario: New receipt while editing
- **WHEN** a booking with one receipt is edited and a new receipt amount is entered
- **THEN** the booking has two receipts

### Requirement: Bookings can be searched and filtered
The system SHALL list bookings newest first, search them by LR number, place, material, consignor, consignee or truck, and filter them by money due, on the road or delivered.

#### Scenario: Search
- **WHEN** the user types part of a truck number
- **THEN** only bookings on matching trucks are listed, whatever the letter case

#### Scenario: Filter by money due
- **WHEN** the user picks the money due filter
- **THEN** only bookings with money left to collect are listed

#### Scenario: Nothing matches
- **WHEN** no booking matches the search and filter
- **THEN** the user sees a message and a way to clear the filters

#### Scenario: Link to a filtered list
- **WHEN** the user opens a saved link to a search or filter
- **THEN** the list shows that same search or filter

### Requirement: Booking status moves one step at a time
The system SHALL move a booking from booked to on the road to delivered, recording the date of each step, and SHALL allow a step to be undone.

#### Scenario: Mark loaded
- **WHEN** a booked trip is marked loaded
- **THEN** it is on the road and today is recorded as the loading date

#### Scenario: Mark delivered
- **WHEN** a trip on the road is marked delivered
- **THEN** it is delivered, today is the delivery date and the loading date is kept

#### Scenario: Undo delivery
- **WHEN** a delivered trip is undone
- **THEN** it is on the road again with no delivery date

### Requirement: Missing bookings are explained
The system SHALL show a clear message and a way back when a booking does not exist.

#### Scenario: Wrong link
- **WHEN** the user opens the details, edit or print page of a booking that does not exist
- **THEN** they see that the LR was not found and a link back to bookings
