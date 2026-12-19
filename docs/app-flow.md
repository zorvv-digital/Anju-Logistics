# Anju Logistics: app flow and open questions

This is the agreed flow for the real app. The code in `frontend/` is a prototype and works differently (see [What changes from the prototype](#what-changes-from-the-prototype)).

**Last updated:** 2026-12-19

**How to read this file**
- Text without a tag is decided.
- **[GREY Qn]** means it is not confirmed. The text describes what we assume for now, and Qn is the question that settles it, listed under [Questions we need answered](#questions-we-need-answered).

**How to update it when an answer comes in**
1. Rewrite the affected flow text to match the answer and remove its [GREY Qn] tag. Search for `Qn`, as it may appear in several places.
2. Move the question to [Answered questions](#answered-questions) with the answer, who gave it and the date. Keep its number, and never reuse numbers.
3. Change the "Last updated" date.

## Users

| User | What they do | Money they see |
|---|---|---|
| **Admin** (company owner) | Everything | Everything, including profit and totals |
| **Accountant** | Makes bills, collects from parties, pays truck owners | Bill amounts and balances, and truck freight. Never profit or overall totals |
| **Godown team** | Creates LRs, assigns them to trucks, prints LRs, updates trip and LR status, including proof of delivery (POD). Nothing else | None. The LR they print shows no amounts |

Expected users: 1 admin, 1 accountant and 2 godown staff. There is more than one godown, and every godown user sees all LRs, whichever godown made them. Each person has their own login, created by the admin.

## Main terms

- **LR:** one consignment, from one consignor to one consignee. It holds no truck and no payment details.
- **Trip:** one truck on one journey. The same truck can make many trips. A trip carries many LRs, from different consignors and consignees.
- **Bill:** made by the accountant after the LR is assigned. It is separate from the LR.
- **Companies:** Anju Logistics and Anju Roadways are separate, each with its own LR number series and its own profit. There is also an Anju Roadways Gujarat LR series. [GREY Q21]

## The flow

```
GODOWN                 GODOWN                 ACCOUNTANT
Create LR     ---->    Assign LR to     --->  Pending bill
Print LR               a truck's trip         Make bill, print, send
(no truck, no money)   LR goes to driver             |
                              |                      v
                              v               Collect from party
                       Location links         Pay truck owner
                       update the LRs
                       on that trip

ADMIN sees every step, plus profit
```

### 1. Enquiry
The consignor or consignee contacts the logistics team. The team collects the details (from, to, goods and so on) and passes them to the godown team.

### 2. Godown creates the LR
- The LR has the sender, the receiver, their addresses, and the other shipment details already in the prototype.
- Godown can edit the LR until it is billed.
- The LR number is given automatically, separately for each company. Numbers keep counting up and never restart each year. The new app continues from these last used numbers: Anju Logistics 1050, Anju Roadways 3195, Anju Roadways Gujarat 120.
- The LR can be printed straight away.
- The client says they first issue a blank LR with the truck number on it. This flow has the truck assigned later, on a separate page. [GREY Q22]

### 3. Godown assigns the LR to a truck
- This happens on a different page from LR creation.
- One trip can carry many LRs. LRs can be linked to a trip or unlinked from it. An LR is on one trip at a time, and its goods are never split across two trucks.
- While assigning, godown can add a new truck, truck owner or driver.
- LRs from both companies can share a trip. The truck's freight is one amount for the whole trip, and it is settled with the truck owner all together.
- The printed LR is handed to the driver.
- An LR can move to another truck, before or after it is loaded. This happens when the first truck takes another load or leaves for any reason. The LR keeps its number.

### 4. Accountant makes the bill
- An LR appears in the accountant's pending bills as soon as it is assigned to a truck.
- The accountant enters one amount per LR and makes the bill. A bill has no charges other than freight. They can print or download the bill and the LR.
- One bill can cover several LRs. Its number is made from the LR numbers it covers, for example "884/885". The client asked for this "if possible".
- The party gets the bill as a PDF file, not a link. How it is sent is for the team to decide: a WhatsApp link cannot carry a file, a phone's share button can attach the PDF, and sending it automatically needs the paid WhatsApp Business API.

### 5. Truck travels
- Trip and LR statuses (truck left, LR delivered, trip completed) are updated by the godown team, the office team that enters LR details. They also record the proof of delivery (POD). What a POD record holds is not decided. [GREY Q23]
- The driver marks the truck's location through links (see [Location links](#location-links)), using the phone's GPS. The driver cannot type the place instead, so a location can only be marked when GPS works.
- A trip can have several stops, and LRs can be delivered at any of them.

### 6. Money is settled
- **From the party:** collect the bill amount. Part payments work as in the prototype. When a party pays, the accountant enters the payment and marks by hand which bills it covers.
- **Amounts taken off a party's bill** are recorded with a reason picked from a list: TDS, Discount or Others. Others needs a note giving the reason.
- **To the truck owner:** pay the trip's freight. Advances, part payments and deductions are recorded on the trip, not on the LR.
- Accountant and admin both handle freight.
- **"To pay" LRs:** the receiver pays the driver directly, and the driver keeps the money. It comes off the trip's freight. Example: trip freight 1,00,000 with one To-pay delivery of 30,000 leaves 70,000 to pay the truck owner, once every LR on the truck is delivered.
- For a To-pay LR, whether a bill is still made, and who records the amount the driver collected, is not decided. [GREY Q24]

## Rules

### LR numbers and cancelling
- No LR number may go missing. Every number is either used by an LR or kept as cancelled.
- An LR can be cancelled only before the truck leaves.
- Cancelling has two choices:
  - **Reuse the number:** the booking is dropped, and the number goes to the next new LR in that company. If several are free, the lowest is used first. Example: 990 and 991 exist and 990 is cancelled this way. The next LR is 990, and the one after it is 992.
  - **Skip the number:** the LR stays on record with its number and the status CANCELLED, and the number is never given out again.
- An LR cancelled to reuse its number stays visible to everyone, but without its number, as that number now belongs to the next LR.
- What happens to the bill of a cancelled LR, and who may cancel, is not decided. For now: the bill is cancelled first. [GREY Q4]

### Location links
- Every generated link is new and unique, and belongs to one trip. It can only update that trip.
- Generating a new link expires the trip's previous link.
- Locations already marked through an expired link are kept, and are used to show the journey. Because old links stop working, the driver cannot add locations out of order.
- Marking the trip as completed expires all its links.
- Locations are saved on the trip. An LR shows only the locations marked while it was on the truck. Once it is delivered, or taken off, it gets no more updates, while the remaining LRs on the trip still do.
- Later, the same data can be used to show the sender and receiver where their goods are.
- The accountant or admin generates the link and sends it to the driver by hand on WhatsApp. It is not sent automatically.

### Damage and other deductions
- Damage, commission and other deductions are taken off the truck owner's payment, as in the prototype. Damage is never taken off the customer's bill.
- The accountant or admin records them.

### Profit
- Trip profit = bills for its LRs, minus discounts, minus truck freight, plus deductions from the truck owner.
- Each company's profit is shown separately. On a shared trip, the one freight amount is split between the companies by weight, using the weight on each company's LRs.
- Only the admin sees profit.

## Questions we need answered

All of these are for the logistics team.

### Ask first: these change the design

**Q4. What happens to an LR's bill when the LR is cancelled, and who may cancel an LR?**
- Known (client, 2026-12-19): an LR can be cancelled only before the truck leaves. Cancelling either reuses the number for the next LR or keeps the LR as CANCELLED with its number skipped. An LR can move to another truck before or after loading.
- Still open: what happens to its bill, and who may cancel.
- Affects: bill cancelling and permissions.
- Assumed for now: the bill is cancelled first.

**Q14. Which old records should move into the new app, and will they still upload Excel files after that?**
- Affects: data import and opening balances.
- Assumed for now: all Excel records move once, including pending amounts. Regular Excel upload has no assumption.
- Akshaj (2026-12-16): will answer this later.

**Q21. What is Anju Roadways Gujarat?** The client gave its last LR number (120) with the other two companies.
- Affects: companies, number series, bills and profit.
- Assumed for now: nothing. It may be a third company, or a branch of Anju Roadways with its own number series.

**Q22. When does the truck number go on the LR?** The client says they first issue a blank LR with the truck number on it, and replace the truck number if that truck leaves.
- Affects: the order of steps 2 and 3, and what the printed LR shows.
- Assumed for now: the flow above. Godown creates the LR, then assigns it to a truck on a separate page.

### Smaller questions

**Q23. What does recording the proof of delivery (POD) mean?** For example, a photo of the signed LR, or only marking the LR as delivered.
- Affects: the delivery screen, and file storage on free hosting.
- Assumed for now: marking the LR as delivered, with a date.

**Q24. For a To-pay LR, is a bill still made, and who records the amount the driver collected?**
- Affects: bills, the truck owner's balance and profit.
- Assumed for now: the accountant enters the To-pay amount. It counts as collected from the party and as paid to the truck owner.

## Answered questions

**Q1. Does a truck deliver at several stops, or only at one final place?**
- Answer: several stops. A truck can unload at different places on the way.
- Answered by: Akshaj, 2026-12-16

**Q2. On a truck carrying both companies' LRs, how is the freight split between the two companies' profit?**
- Answer: one truck can carry both companies' LRs. Its freight is one amount for the whole truck, settled together with the owner (Akshaj, 2026-12-16). It is split between the companies by weight, using the weight on each company's LRs (client, 2026-12-19).
- Answered by: Akshaj, 2026-12-16, and the client, 2026-12-19

**Q3. Can one bill cover several LRs? If yes, does the bill get its own number?**
- Answer: yes. The bill number is made from the LR numbers it covers, for example "884/885", "if possible".
- Answered by: the client, 2026-12-19

**Q5. In "To pay", the receiver pays the driver directly. How does that work when a truck carries goods for several receivers?**
- Answer: the driver keeps the money, and it comes off the trip's total freight. Example: freight 1,00,000 with a To-pay delivery of 30,000 leaves 70,000 to pay the truck owner, after every delivery on the truck. The bill and who records the amount are Q24.
- Answered by: the client, 2026-12-19

**Q6. Should the accountant see and handle truck freight?**
- Answer: yes. The accountant sees the freight and pays truck owners.
- Answered by: Akshaj, 2026-12-16

**Q7. Who records damage, and is it always deducted from the truck owner? Can the customer's bill be reduced too?**
- Answer: both the accountant and the admin record it. It comes off the truck owner's payment only.
- Answered by: Akshaj, 2026-12-16

**Q8. Should cancelled LRs stay visible somewhere, or disappear from the screen?**
- Answer: visible to everyone, but without the LR number, because the number is reused by the next LR. Since then the client added a second kind of cancelling that keeps the number (see Q4).
- Answered by: Akshaj, 2026-12-16

**Q9. Who marks the truck as left, each LR as delivered, and the trip as completed?**
- Answer: the godown team, the office team that enters LR details. They also record the proof of delivery (POD). What a POD record holds is Q23.
- Answered by: the client, 2026-12-19

**Q10. Who sends the location link to the driver, and should it be automatic?**
- Answer: staff send it by hand on WhatsApp. It is not automatic.
- Answered by: the client, 2026-12-19

**Q11. Ashwin's suggestion: after a bill is made, should a button open WhatsApp with the bill link ready for the paying party?**
- Answer: no link. The party should get the bill as a PDF file. How it is sent is for the team to decide (see step 4).
- Answered by: the client, 2026-12-19

**Q12. Can one LR's goods be split across two trucks?**
- Answer: no. One LR always goes on one truck.
- Answered by: Akshaj, 2026-12-16

**Q13. Do LR and bill numbers restart every financial year? What number should each company start from in the new app?**
- Answer: no restart. Last used LR numbers: Anju Logistics 1050, Anju Roadways 3195, Anju Roadways Gujarat 120 (see Q21).
- Answered by: the client, 2026-12-19

**Q15. Who can add or edit records, and until when?**
- Answer: as suggested. Godown can edit an LR until it is billed, and can add trucks, owners and drivers while assigning. After billing, only the accountant or admin can edit. They also correct payments. Every change is kept in a history.
- Answered by: the client, 2026-12-19

**Q16. Can one payment from a party cover several bills? Should TDS be recorded separately from discount?**
- Answer: when a party pays, the accountant marks by hand which bills the payment covers. Amounts taken off a bill get a reason from a list (TDS, Discount, Others), and Others needs a note with the reason.
- Answered by: Akshaj, 2026-12-16

**Q17. Does a bill have charges other than freight?**
- Answer: no, only freight.
- Answered by: the client, 2026-12-19

**Q18. If the phone's GPS does not work, can the driver type the place instead?**
- Answer: no. The location link uses only the phone's GPS. GPS needs the driver to allow location access, and may need a map service to show place names.
- Answered by: Akshaj, 2026-12-16

**Q19. Does each person get their own login?**
- Answer: yes. There are 1 owner, 1 accountant and 2 godown staff, each with their own login. There is more than one godown, and everyone sees each other's LRs.
- Answered by: Akshaj, 2026-12-16

**Q20. Where will the app be hosted, and what is the monthly budget?**
- Answer: on free services, as it is a very basic app. The exact services and database are not chosen yet.
- Answered by: Ashwin, 2026-12-16

## What changes from the prototype

| Area | Prototype | Real app |
|---|---|---|
| Users | Owner and accountant | Admin, accountant and godown team |
| LR and bill | Created together | LR first, then bill after the LR is assigned |
| Truck | Chosen on the LR form | Assigned later, on a separate page [GREY Q22] |
| LRs per truck | Truck details sit on each LR | Many LRs on one trip |
| Freight, payments to truck owner, deductions | On each LR | On the trip |
| Locations | On each LR | On the trip, shown on the LRs it is carrying |
| LR number | Highest number plus one | Lowest reusable cancelled number first, then the next new one. Skipped numbers are never reused |
| Data and login | Saved in the browser, with demo logins | Needs a real database and logins, on free hosting. Old Excel records are moved in once [GREY Q14] |
