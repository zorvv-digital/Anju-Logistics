---
title: Known issues
decision: confirmed
updated: 2026-12-19
---

# Known issues

> Up: [Plan](README.md) · Related: [0011 frontend clean-up](../decisions/0011-frontend-clean-up.md)

Found during the frontend clean-up and left as they were:
- On the booking form, the first press of Save marks the wrong fields but does not jump to the first one. The second press does.
- In the Sheet view, the Deductions column is not shown as money like the other amounts.
- `npm audit` reports 5 known problems in packages that come with `shadcn`. It is a tool for adding components, so check whether it can move out of the app's own packages.
- The client's files are still in the Git history at their old place. Anyone with access to the repository can open them. On 2026-12-16 the GitHub repository (`zorvv-digital/Anju-Logistics`) was **public**, so anyone could. Claude suggested making it private; check whether that was done.
- The prototype was tested in Chrome only, not in Safari or on a real phone.

Fixed by the clean-up, with a follow-up:
- Editing a booking used to delete the truck owner's deductions, so the owner looked owed more than they were. Bookings edited before the fix may have lost deductions.
