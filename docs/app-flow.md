# Anju Logistics: app flow and open questions

This is the agreed flow for the real app. The code in `frontend/` is a prototype and works differently (see [What changes from the prototype](#what-changes-from-the-prototype)).

**Last updated:** 2026-12-16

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
| **Godown team** | Creates LRs, assigns them to trucks, prints LRs. Nothing else | None. The LR they print shows no amounts |

Expected users: 1 admin, 1 accountant and 2 godown staff. There is more than one godown, and every godown user sees all LRs, whichever godown made them. Each person has their own login, created by the admin.

## Main terms

- **LR:** one consignment, from one consignor to one consignee. It holds no truck and no payment details.
- **Trip:** one truck on one journey. The same truck can make many trips. A trip carries many LRs, from different consignors and consignees.
- **Bill:** made by the accountant after the LR is assigned. It is separate from the LR.
- **Companies:** Anju Logistics and Anju Roadways are separate, each with its own LR number series and its own profit.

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
- Godown can edit the LR until it is billed. [GREY Q15]
- The LR number is given automatically, separately for each company. [GREY Q13]
- The LR can be printed straight away.

### 3. Godown assigns the LR to a truck
- This happens on a different page from LR creation.
- One trip can carry many LRs. LRs can be linked to a trip or unlinked from it. An LR is on one trip at a time, and its goods are never split across two trucks.
- While assigning, godown can add a new truck, truck owner or driver. [GREY Q15]
- LRs from both companies can share a trip. The truck's freight is one amount for the whole trip, and it is settled with the truck owner all together.
- The printed LR is handed to the driver.

### 4. Accountant makes the bill
- An LR appears in the accountant's pending bills as soon as it is assigned to a truck.
- The accountant enters one amount per LR [GREY Q17] and makes the bill. They can print or download the bill and the LR.
- One bill can cover several LRs. [GREY Q3]
- A button opens WhatsApp with the bill link ready for the paying party. [GREY Q11]

### 5. Truck travels
- Trip and LR statuses are updated by the accountant or admin. [GREY Q9]
- The driver marks the truck's location through links (see [Location links](#location-links)), using the phone's GPS. The driver cannot type the place instead, so a location can only be marked when GPS works.
- A trip can have several stops, and LRs can be delivered at any of them.

### 6. Money is settled
- **From the party:** collect the bill amount. Part payments work as in the prototype. When a party pays, the accountant enters the payment and marks by hand which bills it covers.
- **Amounts taken off a party's bill** are recorded with a reason picked from a list: TDS, Discount or Others. Others needs a note giving the reason.
- **To the truck owner:** pay the trip's freight. Advances, part payments and deductions are recorded on the trip, not on the LR.
- Accountant and admin both handle freight.
- "To pay" LRs, where the receiver pays the driver directly, have no agreed flow yet. [GREY Q5]

## Rules

### LR numbers and cancelling
- No LR number may be left unused.
- An LR can sometimes be cancelled. Until when (after billing, or after the truck leaves) is not decided. For now: only before the truck takes it away. [GREY Q4]
- A cancelled number goes to the next new LR in that company. If several are free, the lowest is used first.
- Example: 990 and 991 exist and 990 is cancelled. The next LR is 990, and the one after it is 992.
- An LR that already has a bill needs its bill cancelled first. [GREY Q4]
- Cancelled LRs are kept on record and visible to everyone, but without their LR number, as that number now belongs to the next LR.

### Location links
- Every generated link is new and unique, and belongs to one trip. It can only update that trip.
- Generating a new link expires the trip's previous link.
- Locations already marked through an expired link are kept, and are used to show the journey. Because old links stop working, the driver cannot add locations out of order.
- Marking the trip as completed expires all its links.
- Locations are saved on the trip. An LR shows only the locations marked while it was on the truck. Once it is delivered, or taken off, it gets no more updates, while the remaining LRs on the trip still do.
- Later, the same data can be used to show the sender and receiver where their goods are.
- The accountant or admin generates the link and sends it to the driver by hand. [GREY Q10]

### Damage and other deductions
- Damage, commission and other deductions are taken off the truck owner's payment, as in the prototype. Damage is never taken off the customer's bill.
- The accountant or admin records them.

### Profit
- Trip profit = bills for its LRs, minus discounts, minus truck freight, plus deductions from the truck owner.
- Each company's profit is shown separately. On a shared trip, how the one freight amount is split between the companies' profit is not decided. For now: by bill amount, and the admin can change the split. [GREY Q2]
- Only the admin sees profit.

## Questions we need answered

All of these are for the logistics team.

### Ask first: these change the design

**Q2. On a truck carrying both companies' LRs, how is the freight split between the two companies' profit?**
- Known (Akshaj, 2026-12-16): one truck can carry both companies' LRs. Its freight is calculated as one amount for the whole truck and settled together with the owner.
- Still open: how that one amount is divided when working out each company's profit.
- Affects: each company's profit.
- Assumed for now: split by bill amount. The admin can change the split.

**Q3. Can one bill cover several LRs? If yes, does the bill get its own number?**
- Affects: bill design and numbering. Today the bill number is the same as the LR number, and the client's Excel has entries such as "Incl in LR#884".
- Assumed for now: yes, one bill can cover several LRs. The numbering has no assumption.

**Q4. Until when can an LR be cancelled or moved to another truck: after it is billed, or while it is in transit? What happens to its bill?**
- Known (Akshaj, 2026-12-16): an LR can sometimes be cancelled, and its number must not be left unused. It goes to the next new LR.
- Still open: the cut-off, moving to another truck, and what happens to the bill.
- Affects: bill cancelling and trip history.
- Assumed for now: it can be cancelled only before the truck leaves, after its bill is cancelled.

**Q5. In "To pay", the receiver pays the driver directly. How does that work when a truck carries goods for several receivers?**
- Affects: collections, truck owner payments and profit.
- Assumed for now: nothing. This needs an answer before the payment part is designed.

**Q13. Do LR and bill numbers restart every financial year? What number should each company start from in the new app?**
- Affects: numbering, reuse of cancelled numbers and search.
- Assumed for now: no restart. Each company continues from its last used LR number.

**Q14. Which old records should move into the new app, and will they still upload Excel files after that?**
- Affects: data import and opening balances.
- Assumed for now: all Excel records move once, including pending amounts. Regular Excel upload has no assumption.
- Akshaj (2026-12-16): will answer this later.

### Smaller questions

**Q9. Who marks the truck as left, each LR as delivered, and the trip as completed?**
- Affects: permissions, the cancelling cut-off and when links expire.
- Assumed for now: the accountant or admin.

**Q10. Who sends the location link to the driver, and should it be automatic?**
- Affects: cost. The client's notes ask for it automatically every 3 to 5 hours, which needs a paid messaging service. Sending by hand on WhatsApp does not.
- Assumed for now: sent by hand by the accountant or admin.

**Q11. Ashwin's suggestion: after a bill is made, should a button open WhatsApp with the bill link ready for the paying party?**
- Affects: the billing page. A button cannot attach the PDF itself, so it sends a link. Fully automatic sending needs the paid WhatsApp Business API.
- Assumed for now: include the button, if the team agrees.

**Q15. Who can add or edit records, and until when?** This covers LRs after assigning or billing, payments entered wrongly, and new trucks, truck owners and drivers.
- Affects: permissions and change history.
- Assumed for now: godown can edit an LR until it is billed, and can add trucks, owners and drivers while assigning. After billing, only the accountant or admin can edit. They also correct payments. Every change is kept in a history.

**Q17. Does a bill have charges other than freight?** The printed LR form shows "S. T. Charges 100".
- Affects: bill amount and print layout.
- Assumed for now: no, one amount per LR, as in the prototype.

## Answered questions

**Q1. Does a truck deliver at several stops, or only at one final place?**
- Answer: several stops. A truck can unload at different places on the way.
- Answered by: Akshaj, 2026-12-16

**Q6. Should the accountant see and handle truck freight?**
- Answer: yes. The accountant sees the freight and pays truck owners.
- Answered by: Akshaj, 2026-12-16

**Q7. Who records damage, and is it always deducted from the truck owner? Can the customer's bill be reduced too?**
- Answer: both the accountant and the admin record it. It comes off the truck owner's payment only.
- Answered by: Akshaj, 2026-12-16

**Q8. Should cancelled LRs stay visible somewhere, or disappear from the screen?**
- Answer: visible to everyone, but without the LR number, because the number is reused by the next LR.
- Answered by: Akshaj, 2026-12-16

**Q12. Can one LR's goods be split across two trucks?**
- Answer: no. One LR always goes on one truck.
- Answered by: Akshaj, 2026-12-16

**Q16. Can one payment from a party cover several bills? Should TDS be recorded separately from discount?**
- Answer: when a party pays, the accountant marks by hand which bills the payment covers. Amounts taken off a bill get a reason from a list (TDS, Discount, Others), and Others needs a note with the reason.
- Answered by: Akshaj, 2026-12-16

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
| Truck | Chosen on the LR form | Assigned later, on a separate page |
| LRs per truck | Truck details sit on each LR | Many LRs on one trip |
| Freight, payments to truck owner, deductions | On each LR | On the trip |
| Locations | On each LR | On the trip, shown on the LRs it is carrying |
| LR number | Highest number plus one | Lowest cancelled number first, then the next new one |
| Data and login | Saved in the browser, with demo logins | Needs a real database and logins, on free hosting. Old Excel records are moved in once [GREY Q14] |
