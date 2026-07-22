# Architecture

## V1 structure

```mermaid
flowchart LR
  Seed["Synthetic seed factory"] --> Schema["Zod domain validation"]
  Browser["Browser local storage"] --> Store["Demo storage adapter"]
  Store --> Schema
  Schema --> Rules["Pure execution rules"]
  Rules --> Views["Today, pillar, and weekly views"]
  Views --> User["Human review and action"]
  User --> Store
```

The UI does not calculate business rules directly. Recurrence, completion, capacity, conflict, missing-data, and overdue logic live in pure functions. The Zod schema validates all stored state at the boundary. Invalid or corrupted browser data safely falls back to a fresh synthetic seed.

## Domain model

Each work item has:

- Stable ID, title, pillar, owner, kind, status, and priority
- Capacity weight
- Optional scheduled date, time, and duration for commitments
- Optional due date for flexible work
- Optional daily or weekly recurrence rule
- Notes, tags, and a locked-decision flag

Completion is stored by `date -> item IDs`. A recurring item completed today remains due on its next recurrence date.

## Storage boundary

V1 uses a small browser storage adapter because the demo is public, synthetic, and must not collect visitor information. The execution engine accepts plain validated state and has no browser dependency.

A later authenticated adapter can implement the same load, save, and reset responsibilities using a database or API. Authentication is intentionally documented rather than simulated in the public demo.

## Integration boundary

Future calendar import should normalize external events into commitment items through a one-way adapter. Recurring responsibilities remain domain records and are not duplicated as calendar events. Import never grants an integration authority to change protected decisions.

## Safety and accessibility

- No private source data or secrets are required.
- All demo mutations remain in the visitor's browser.
- Locked decisions cannot be completed from the UI.
- Evidence is shown with plain-language labels instead of opaque AI scores.
- Controls use native buttons, labels, focus states, and mobile-safe hit areas.
