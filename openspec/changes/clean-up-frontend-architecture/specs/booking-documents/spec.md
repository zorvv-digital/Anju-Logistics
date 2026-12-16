# Spec Delta

## Purpose

Produces the invoice and lorry receipt for a booking in the format the client sends today, ready to print or save as a PDF.

## ADDED Requirements

### Requirement: Invoice and lorry receipt for a booking
The system SHALL show a printable invoice followed by the consignee copy of the lorry receipt, filled in from the booking.

#### Scenario: Invoice
- **WHEN** the print page of a booking is opened
- **THEN** the invoice shows the billing party and GST, LR number, date, truck, route, material and amount

#### Scenario: Lorry receipt
- **WHEN** the print page of a booking is opened
- **THEN** the receipt shows the consignor, consignee, route, truck and material, and marks the payment type

#### Scenario: Another billing party
- **WHEN** a booking is billed to another party
- **THEN** the invoice is made out to that party and the receipt still names the consignor and consignee

### Requirement: Company letterhead
The system SHALL use the letterhead of the booking's own company.

#### Scenario: Roadways booking
- **WHEN** a Roadways booking is printed
- **THEN** both pages carry the Anju Roadways name

### Requirement: Amount in words
The system SHALL write the invoice amount in words using lakh and crore.

#### Scenario: Round thousands
- **WHEN** the amount is ₹90,000
- **THEN** the invoice reads "Rs. Ninety Thousand Only"

#### Scenario: Lakhs
- **WHEN** the amount is ₹1,25,500
- **THEN** the invoice reads "Rs. One Lakh Twenty Five Thousand Five Hundred Only"
