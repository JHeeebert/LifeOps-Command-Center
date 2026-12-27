# Delivery Plan

## Slice 1: Public execution core

**User problem:** A portfolio reviewer needs a safe, working product that proves the operating model instead of a static concept.

**Acceptance criteria:**

- Synthetic personas only
- Calendar commitments separated from recurring and flexible execution
- Top three, owner lanes, exceptions, and work that can wait
- Completion persisted by date
- Conflict, missing-data, overdue, and capacity evidence
- Resettable local demo
- Unit-tested decision rules
- Mobile-first interface and portfolio documentation

**Affected areas:** schema, seed data, execution engine, local store, application views, design system, tests, metadata, and documentation.

## Slice 2: Weekly history and profile depth

Extend the V1 profile cards into dedicated profile pages, add a seven-day completion history, explicit next-week priorities, and tests for week-boundary behavior.

## Slice 3: Integration-ready boundaries

Add JSON import/export, a calendar adapter contract, stronger error and empty states, and an authenticated persistence design spike.

## Slice 4: Portfolio integration and deployment

Deploy the demo, complete browser and accessibility checks, add a flagship case study to the main portfolio, and verify the five-minute tour on phone and desktop.

## Delivery controls

Each slice must preserve synthetic-data safety, global top-three limits, stable IDs, date-scoped completion, locked decisions, and a passing quality suite.
