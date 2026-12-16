# Spec Delta

## Purpose

Shows what each truck owner is owed across both companies and lets staff pay them over several trips at once, with deductions.

## ADDED Requirements

### Requirement: One balance per truck owner
The system SHALL show each truck owner one balance covering their unpaid trips in both companies, largest first.

#### Scenario: Trips in both companies
- **WHEN** an owner is due ₹2,000 on a Logistics trip and ₹2,000 on a Roadways trip
- **THEN** the owner is listed once with ₹4,000 due

#### Scenario: Company switch
- **WHEN** one company is chosen in the top bar
- **THEN** owner balances still cover both companies

#### Scenario: Figures add up
- **WHEN** an owner's freight, paid and deducted amounts are shown
- **THEN** they cover only unpaid trips, and freight less paid less deducted equals the balance

### Requirement: Owners can be found by name or truck
The system SHALL find owners by part of their name or of any of their truck numbers, ignoring spaces, dashes, dots and letter case in truck numbers.

#### Scenario: Truck typed differently
- **WHEN** a truck is saved as "KL 49-H 9086" and the user searches "kl49h9086"
- **THEN** its owner is listed

### Requirement: A total is spread over trips oldest first
The system SHALL spread a typed total over the owner's unpaid trips, filling the oldest before the next.

#### Scenario: Part payment
- **WHEN** ₹100,000 is typed for two trips due ₹85,000 each
- **THEN** the older trip gets ₹85,000 and the newer one ₹15,000

#### Scenario: One trip changed by hand
- **WHEN** the user changes the amount on one trip
- **THEN** the total follows the trips

### Requirement: Deductions can be made while paying
The system SHALL allow one deduction per trip for commission, damages or another reason while paying an owner.

#### Scenario: Deduction on a fully paid trip
- **WHEN** a ₹500 deduction is added to a trip due ₹2,000 that is being paid in full
- **THEN** the payment on that trip drops to ₹1,500

#### Scenario: Deduction only
- **WHEN** a deduction is entered and nothing is paid
- **THEN** the deduction can be saved by itself

#### Scenario: Other reason not written
- **WHEN** the reason is "Others" and no reason is written
- **THEN** saving is refused and that trip opens with a message

### Requirement: Settlements are checked before saving
The system SHALL refuse a settlement with a wrong amount, no amount at all or no date.

#### Scenario: More than is due
- **WHEN** payment and deduction together are more than is due on a trip
- **THEN** saving is refused and the trip shows how much is due

#### Scenario: Nothing entered
- **WHEN** there is no payment and no deduction
- **THEN** the user is asked to enter one

### Requirement: Settlements are recorded on each trip
The system SHALL record each payment and deduction on its own trip with the chosen date and note.

#### Scenario: Saved
- **WHEN** a settlement is confirmed
- **THEN** only trips with a payment or deduction change, and the owner's balance drops by the total

#### Scenario: No note written
- **WHEN** no note is written
- **THEN** the note is "Part payment" if money is still due, otherwise "Weekly settlement"
