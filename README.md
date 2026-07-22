# LifeOps Command Center

LifeOps Command Center is an AI-assisted personal operations system that turns fragmented commitments, recurring responsibilities, priorities, and open loops into clear daily execution visibility.

This public portfolio project is a sanitized fork of a private source product. It contains only fictional personas and synthetic scenarios. No family, employer, customer, recruiting, medical, payment, location, or calendar data was copied into this repository.

## Why this is not a task list

The product separates four kinds of information that ordinary task managers often flatten together:

- Calendar commitments with real times and durations
- Flexible daily execution driven by recurrence and due rules
- Weekly operating evidence about completion, capacity, risk, and conflicts
- Strategic work such as locked decisions, dependencies, and intentionally parked ideas

The result answers practical operating questions: What must move today? Who owns it? Where is capacity tight? What evidence needs a decision? What can safely wait?

## V1 capabilities

- Today view with top three priorities, scheduled commitments, recurring execution, owner lanes, exceptions, and safe-to-wait work
- Family, Career, Home, Administration, Weekly Review, and Parking Lot views
- Daily and weekly recurrence rules
- Completion state stored independently by date
- Capacity score derived from incomplete due work
- Schedule-overlap, missing-time, and overdue detection
- Locked decisions that cannot be casually checked off
- Quick add and reset using browser-local storage
- Mobile-first responsive design and accessible control labels
- Unit tests for recurrence, completion, capacity, storage recovery, conflict, and data-quality logic

## Five-minute recruiter path

1. Open **Today** and scan completion, capacity, conflicts, and data gaps.
2. Review **Decision attention** to see the evidence behind a human-owned decision.
3. Complete an item and watch the score and capacity change.
4. Open **Weekly Review** to see how daily execution becomes operating evidence.
5. Read [CASE_STUDY.md](CASE_STUDY.md) and [DECISIONS.md](DECISIONS.md) for product and delivery judgment.

## Run locally

Requirements: Node.js 20+ and pnpm.

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

Quality commands:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Technical shape

- Next.js App Router, React, TypeScript, and Zod
- Pure execution rules in `src/lib/execution.ts`
- Validated domain model in `src/lib/schema.ts`
- Synthetic seed factory in `src/data/synthetic-seed.ts`
- Replaceable browser-local demo store in `src/lib/demo-store.ts`
- No authentication or server persistence in the public V1

The simple storage choice is deliberate for a safe, inspectable public demo. The domain and execution layers do not depend on localStorage, allowing a future authenticated persistence adapter without rewriting the product rules.

## Documentation

- [Product vision](PRODUCT_VISION.md)
- [Architecture](ARCHITECTURE.md)
- [Delivery plan](DELIVERY_PLAN.md)
- [Decision log](DECISIONS.md)
- [Case study](CASE_STUDY.md)
- [Synthetic demo data](DEMO_DATA.md)
- [Roadmap](ROADMAP.md)

## AI and accountability

AI supported discovery, requirements shaping, documentation, prototyping, implementation, and test generation. Product scope, privacy boundaries, acceptance criteria, tradeoffs, and every decision represented by the application remain human-owned. LifeOps surfaces evidence; it does not make unsupported decisions for the user.
