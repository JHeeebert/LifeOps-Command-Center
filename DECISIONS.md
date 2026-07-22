# Decision Log

## D001: Fork behavior, not private data

**Decision:** Reuse the proven Next.js, TypeScript, Zod, PWA, and domain-validation approach while replacing private routes, state, personas, configuration, and documentation.

**Reason:** The goal is an incremental public product, not a disconnected rewrite. Privacy requires a clean synthetic boundary.

## D002: Keep calendar and execution separate

**Decision:** Commitment records use scheduled dates, times, and durations. Recurring responsibilities use explicit recurrence rules and date-scoped completion.

**Reason:** Turning every task into an event creates calendar noise and hides the difference between time collision and incomplete execution.

## D003: Browser-local persistence for public V1

**Decision:** Store synthetic demo mutations in localStorage behind a small adapter.

**Reason:** It provides inspectable persistence without accounts, secrets, or data collection. The pure domain layer remains replaceable.

## D004: Evidence before recommendation

**Decision:** Show conflicts, missing information, capacity, overdue work, and completion calculations. Do not have AI choose which commitment should win.

**Reason:** The system improves judgment without removing human ownership or pretending incomplete data is certain.

## D005: Cap active priorities at three

**Decision:** Validate a maximum of three active top-priority items.

**Reason:** A command center that labels everything critical provides no meaningful prioritization.

## D006: Protect locked decisions

**Decision:** Locked decision items remain visible but cannot be checked off casually.

**Reason:** New work should not silently reopen an explicit capacity or strategy boundary.

## D007: No decorative complexity

**Decision:** Do not add a database, OAuth, AI API, or calendar provider until a documented slice needs it.

**Reason:** Stack complexity is not product proof. Clear rules, boundaries, tests, and user value are.
