"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createSyntheticSeed } from "@/data/synthetic-seed";
import { loadDemoState, resetDemoState, saveDemoState } from "@/lib/demo-store";
import {
  capacityUsed,
  commitmentsForDate,
  completionScore,
  dueExecutionItems,
  findCommitmentConflicts,
  isCompleted,
  isRecurringDue,
  localDateKey,
  missingScheduleData,
  overdueItems,
  toggleCompletion,
  weeklyConsistency,
} from "@/lib/execution";
import {
  assertTopThree,
  owners,
  pillarIds,
  type LifeOpsItem,
  type LifeOpsState,
  type Owner,
  type PillarId,
} from "@/lib/schema";

type ViewId = PillarId | "today" | "weekly";

const nav: { id: ViewId; label: string; short: string; href: string; symbol: string }[] = [
  { id: "today", label: "Today", short: "Today", href: "/", symbol: "01" },
  { id: "family", label: "Family", short: "Family", href: "/pillar/family", symbol: "02" },
  { id: "career", label: "Career", short: "Career", href: "/pillar/career", symbol: "03" },
  { id: "home", label: "Home", short: "Home", href: "/pillar/home", symbol: "04" },
  { id: "admin", label: "Administration", short: "Admin", href: "/pillar/admin", symbol: "05" },
  { id: "weekly", label: "Weekly Review", short: "Review", href: "/weekly", symbol: "06" },
  { id: "archive", label: "Parking Lot", short: "Parked", href: "/pillar/archive", symbol: "07" },
];

const viewCopy: Record<ViewId, { eyebrow: string; title: string; description: string }> = {
  today: {
    eyebrow: "Daily execution visibility",
    title: "Today",
    description: "See what is scheduled, what must move, where capacity is tight, and what can safely wait.",
  },
  family: {
    eyebrow: "Shared execution",
    title: "Family",
    description: "Responsibilities, commitments, and handoffs grouped around people rather than scattered reminders.",
  },
  career: {
    eyebrow: "Protected growth",
    title: "Career",
    description: "Focus blocks, portfolio delivery, certification work, and the next meaningful career action.",
  },
  home: {
    eyebrow: "Home operations",
    title: "Home",
    description: "Maintenance, recurring household execution, and dependencies that need a clear owner.",
  },
  admin: {
    eyebrow: "Open-loop control",
    title: "Administration",
    description: "Forms, calls, confirmations, and waiting items without turning everything into a calendar event.",
  },
  weekly: {
    eyebrow: "Operating review",
    title: "Weekly Review",
    description: "Completion, capacity, conflicts, locked decisions, and priorities for the next operating cycle.",
  },
  archive: {
    eyebrow: "Parked on purpose",
    title: "Parking Lot",
    description: "Ideas and low-value work protected from daily attention until priorities genuinely change.",
  },
};

export function CommandCenter({ initialPillar = "today" }: { initialPillar?: string }) {
  const selected = (initialPillar === "weekly" ? "weekly" : initialPillar) as ViewId;
  const today = useMemo(() => localDateKey(), []);
  const [state, setState] = useState<LifeOpsState>(() => createSyntheticSeed(today));
  const [showAdd, setShowAdd] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setState(loadDemoState(window.localStorage, today)), 0);
    return () => window.clearTimeout(timer);
  }, [today]);

  function commit(next: LifeOpsState) {
    assertTopThree(next.items);
    setState(next);
    saveDemoState(window.localStorage, next);
  }

  function toggle(item: LifeOpsItem) {
    if (!state) return;
    commit(toggleCompletion(state, item.id, today));
  }

  function reset() {
    const next = resetDemoState(window.localStorage, today);
    setState(next);
    setNotice("Synthetic demo reset.");
    window.setTimeout(() => setNotice(""), 2400);
  }

  function addTask(input: { title: string; pillar: PillarId; owner: Owner }) {
    if (!state) return;
    const next: LifeOpsState = {
      ...state,
      items: [
        ...state.items,
        {
          id: `demo-${crypto.randomUUID()}`,
          title: input.title,
          pillar: input.pillar,
          owner: input.owner,
          kind: "task",
          status: "next",
          priority: "normal",
          capacity: 1,
          scheduledDate: null,
          scheduledTime: null,
          durationMinutes: null,
          dueDate: today,
          recurrence: null,
          notes: "Added locally in this browser. No information is sent to a server.",
          locked: false,
          tags: ["local-demo"],
        },
      ],
      updatedAt: new Date().toISOString(),
    };
    commit(next);
    setShowAdd(false);
    setNotice("Local demo item added.");
    window.setTimeout(() => setNotice(""), 2400);
  }

  const copy = viewCopy[selected] ?? viewCopy.today;
  return (
    <div className="app-shell" data-view={selected}>
      <aside className="sidebar">
        <Brand />
        <nav aria-label="LifeOps sections">
          {nav.map((entry) => <NavLink key={entry.id} entry={entry} selected={selected} />)}
        </nav>
        <div className="sidebar-note"><strong>Synthetic public demo</strong><span>Local browser storage only</span></div>
      </aside>

      <main>
        <div className="demo-bar">
          <span><b>Synthetic demo</b> No personal or employer data</span>
          <button type="button" onClick={reset}>Reset demo</button>
        </div>
        <header className="page-hero">
          <div>
            <p className="eyebrow">{copy.eyebrow}</p>
            <h1>{copy.title}</h1>
            <p>{copy.description}</p>
          </div>
          <span className="hero-mark" aria-hidden="true">{nav.find((entry) => entry.id === selected)?.symbol ?? "01"}</span>
        </header>

        {selected === "today" && <TodayView state={state} today={today} onToggle={toggle} />}
        {selected === "weekly" && <WeeklyView state={state} today={today} onToggle={toggle} />}
        {pillarIds.includes(selected as PillarId) && <PillarView state={state} pillar={selected as PillarId} today={today} onToggle={toggle} />}

        <button className="quick-add" type="button" aria-label="Add local item" onClick={() => setShowAdd(true)}>Add local item</button>
        {showAdd && <QuickAdd onClose={() => setShowAdd(false)} onSave={addTask} />}
        {notice && <div className="toast" role="status">{notice}</div>}
      </main>

      <nav className="bottom-nav" aria-label="Primary navigation">
        {nav.slice(0, 3).map((entry) => <NavLink key={entry.id} entry={entry} selected={selected} compact />)}
        <NavLink entry={nav[5]} selected={selected} compact />
        <NavLink entry={nav[4]} selected={selected} compact />
      </nav>
    </div>
  );
}

function TodayView({ state, today, onToggle }: ViewProps) {
  const commitments = commitmentsForDate(state.items, today);
  const conflicts = findCommitmentConflicts(state.items, today);
  const missing = missingScheduleData(state.items, today);
  const overdue = overdueItems(state.items, today);
  const execution = dueExecutionItems(state.items, today);
  const top = execution.filter((item) => item.priority === "top3");
  const recurring = execution.filter((item) => item.kind === "recurring" && isRecurringDue(item, today));
  const waiting = state.items.filter((item) => ["waiting", "archived"].includes(item.status));
  const used = capacityUsed(state, today);
  const score = completionScore(state, today);

  return <div className="sections">
    <section className="health-grid" aria-label="Delivery health">
      <Metric label="Completion" value={`${score}%`} detail={"today's due execution"} />
      <Metric label="Capacity" value={`${used}/${state.capacityLimit}`} detail={used >= state.capacityLimit ? "at operating limit" : "room remains"} tone={used >= state.capacityLimit ? "warn" : ""} />
      <Metric label="Conflicts" value={String(conflicts.length)} detail="time overlaps" tone={conflicts.length ? "risk" : ""} />
      <Metric label="Data gaps" value={String(missing.length)} detail="schedule details" tone={missing.length ? "warn" : ""} />
    </section>

    {(conflicts.length > 0 || missing.length > 0) && <section className="attention-card">
      <div><p className="eyebrow">Decision attention</p><h2>Execution needs clarification</h2></div>
      <ul>
        {conflicts.map((conflict) => <li key={`${conflict.first.id}-${conflict.second.id}`}><strong>Schedule conflict:</strong> {conflict.first.title} overlaps {conflict.second.title}.</li>)}
        {missing.map((item) => <li key={item.id}><strong>Missing information:</strong> {item.title} does not have a confirmed time.</li>)}
      </ul>
      <p>LifeOps surfaces evidence. A person still owns the decision.</p>
    </section>}

    <Section title="Top three priorities" count={top.length} intro="The smallest set of work that must move today.">
      {top.map((item) => <ItemCard key={item.id} item={item} state={state} today={today} onToggle={onToggle} />)}
    </Section>

    <Section title="Scheduled commitments" count={commitments.length} intro="Real time commitments stay separate from flexible daily execution.">
      {commitments.map((item) => <ItemCard key={item.id} item={item} state={state} today={today} onToggle={onToggle} />)}
    </Section>

    <Section title="Recurring execution" count={recurring.length} intro="Due from explicit recurrence rules, not duplicated calendar events.">
      {recurring.map((item) => <ItemCard key={item.id} item={item} state={state} today={today} onToggle={onToggle} />)}
    </Section>

    <Section title="Exceptions" count={overdue.length + missing.length} intro="Overdue work and incomplete commitment data are visible before they become surprises." tone="quiet">
      {overdue.map((item) => <ItemCard key={item.id} item={item} state={state} today={today} onToggle={onToggle} compact />)}
      {missing.map((item) => <ItemCard key={item.id} item={item} state={state} today={today} onToggle={onToggle} compact />)}
    </Section>

    <OwnerLanes items={execution.filter((item) => item.kind !== "recurring" && item.priority !== "top3")} state={state} today={today} onToggle={onToggle} />

    <Section title="Can safely wait" count={waiting.length} intro="Waiting and parked work stays visible without competing for today's attention." tone="quiet">
      {waiting.map((item) => <ItemCard key={item.id} item={item} state={state} today={today} onToggle={onToggle} compact />)}
    </Section>
  </div>;
}

function WeeklyView({ state, today, onToggle }: ViewProps) {
  const execution = dueExecutionItems(state.items, today);
  const incompleteRecurring = execution.filter((item) => item.kind === "recurring" && !isCompleted(state, item.id, today));
  const decisions = state.items.filter((item) => item.kind === "decision");
  const waiting = state.items.filter((item) => item.status === "waiting");
  return <div className="sections">
    <section className="review-summary">
      <p className="eyebrow">V1 review preview</p>
      <h2>{completionScore(state, today)}% of today&apos;s execution complete</h2>
      <p>The first vertical slice calculates completion and risk from local synthetic state. Historical trend reporting comes in the next slice.</p>
    </section>
    <Section title="Missed recurring work" count={incompleteRecurring.length} intro="Recurring work that is due today and still open.">
      {incompleteRecurring.map((item) => <ItemCard key={item.id} item={item} state={state} today={today} onToggle={onToggle} />)}
    </Section>
    <Section title="Capacity and schedule risks" count={findCommitmentConflicts(state.items, today).length + missingScheduleData(state.items, today).length} intro="Evidence that should shape next-week sequencing.">
      <ReviewLine label="Capacity" value={`${capacityUsed(state, today)} of ${state.capacityLimit} points committed`} />
      <ReviewLine label="Conflicts" value={`${findCommitmentConflicts(state.items, today).length} overlapping commitment`} />
      <ReviewLine label="Data quality" value={`${missingScheduleData(state.items, today).length} commitment missing a time`} />
    </Section>
    <Section title="Decisions and dependencies" count={decisions.length + waiting.length} intro="Locked decisions stay protected; waiting items stay owned.">
      {decisions.map((item) => <ItemCard key={item.id} item={item} state={state} today={today} onToggle={onToggle} compact />)}
      {waiting.map((item) => <ItemCard key={item.id} item={item} state={state} today={today} onToggle={onToggle} compact />)}
    </Section>
  </div>;
}

function PillarView({ state, pillar, today, onToggle }: ViewProps & { pillar: PillarId }) {
  const items = pillar === "archive"
    ? state.items.filter((item) => item.status === "archived" || item.pillar === "archive")
    : state.items.filter((item) => item.pillar === pillar && item.status !== "archived");
  const active = items.filter((item) => !["waiting", "done", "archived"].includes(item.status));
  const waiting = items.filter((item) => item.status === "waiting");
  return <div className="sections">
    {pillar === "family" && <FamilyProfiles state={state} today={today} />}
    <section className="pillar-summary">
      <div><span>{active.length}</span><p>active items</p></div>
      <div><span>{waiting.length}</span><p>waiting</p></div>
      <div><span>{items.filter((item) => item.kind === "commitment").length}</span><p>commitments</p></div>
    </section>
    <Section title={pillar === "archive" ? "Parked on purpose" : "Needs action"} count={active.length} intro="Execution stays scoped to this operating lane.">
      {active.map((item) => <ItemCard key={item.id} item={item} state={state} today={today} onToggle={onToggle} />)}
    </Section>
    {waiting.length > 0 && <Section title="Waiting, not urgent" count={waiting.length} intro="Dependencies remain visible without becoming daily status theater." tone="quiet">
      {waiting.map((item) => <ItemCard key={item.id} item={item} state={state} today={today} onToggle={onToggle} compact />)}
    </Section>}
  </div>;
}

function FamilyProfiles({ state, today }: { state: LifeOpsState; today: string }) {
  return <section className="section">
    <div className="section-head"><div><h2>Operating profiles</h2><p>Ownership, near-term commitments, and seven-day recurring consistency.</p></div><span>{owners.length}</span></div>
    <div className="profile-grid">
      {owners.map((owner) => {
        const open = state.items.filter((item) => item.owner === owner && !["done", "archived", "waiting"].includes(item.status));
        const nextCommitment = state.items
          .filter((item) => item.owner === owner && item.kind === "commitment" && item.scheduledDate && item.scheduledDate >= today)
          .sort((first, second) => `${first.scheduledDate}${first.scheduledTime ?? "99:99"}`.localeCompare(`${second.scheduledDate}${second.scheduledTime ?? "99:99"}`))[0];
        return <article className="profile-card" key={owner}>
          <div><strong>{owner}</strong><span>{weeklyConsistency(state, owner, today)}%</span></div>
          <p>Seven-day recurring consistency</p>
          <dl><div><dt>Open</dt><dd>{open.length}</dd></div><div><dt>Next</dt><dd>{nextCommitment?.scheduledTime ? formatTime(nextCommitment.scheduledTime) : "Clear"}</dd></div></dl>
        </article>;
      })}
    </div>
  </section>;
}

type ViewProps = { state: LifeOpsState; today: string; onToggle(item: LifeOpsItem): void };

function OwnerLanes({ items, ...props }: { items: LifeOpsItem[] } & ViewProps) {
  return <section className="section owner-section">
    <div className="section-head"><div><h2>Execution by owner</h2><p>Responsibility is visible before work becomes urgent.</p></div></div>
    <div className="owner-grid">
      {owners.map((owner) => {
        const owned = items.filter((item) => item.owner === owner);
        return <div className="owner-lane" key={owner}><div><strong>{owner}</strong><span>{owned.length}</span></div>{owned.length ? owned.map((item) => <ItemCard key={item.id} item={item} {...props} compact />) : <p>Clear for now.</p>}</div>;
      })}
    </div>
  </section>;
}

function ItemCard({ item, state, today, onToggle, compact = false }: { item: LifeOpsItem; compact?: boolean } & ViewProps) {
  const complete = isCompleted(state, item.id, today);
  const canComplete = !item.locked && item.status !== "archived";
  return <article className={`item-card ${complete ? "complete" : ""} ${item.locked ? "locked" : ""}`}>
    <button type="button" className="check" disabled={!canComplete} onClick={() => onToggle(item)} aria-label={`${complete ? "Reopen" : "Complete"} ${item.title}`}>{complete ? "Done" : ""}</button>
    <div>
      <div className="item-title"><strong>{item.title}</strong>{item.locked && <span>Locked decision</span>}</div>
      <p className="item-label">{item.owner} / {item.pillar} / {item.kind}</p>
      {!compact && item.notes && <p className="item-notes">{item.notes}</p>}
      <div className="item-meta">
        {item.scheduledTime && <span>{formatTime(item.scheduledTime)}</span>}
        {item.scheduledDate && !item.scheduledTime && <span className="warning">Time missing</span>}
        {item.status === "waiting" && <span>Waiting</span>}
        {item.priority === "top3" && <span>Top three</span>}
        <span>{item.capacity} capacity</span>
      </div>
    </div>
  </article>;
}

function Metric({ label, value, detail, tone = "" }: { label: string; value: string; detail: string; tone?: string }) {
  return <article className={`metric ${tone}`}><span>{label}</span><strong>{value}</strong><p>{detail}</p></article>;
}

function ReviewLine({ label, value }: { label: string; value: string }) {
  return <div className="review-line"><strong>{label}</strong><span>{value}</span></div>;
}

function Section({ title, count, intro, tone = "", children }: { title: string; count: number; intro: string; tone?: string; children: React.ReactNode }) {
  return <section className={`section ${tone}`}><div className="section-head"><div><h2>{title}</h2><p>{intro}</p></div><span>{count}</span></div><div className="card-list">{children}</div></section>;
}

function QuickAdd({ onClose, onSave }: { onClose(): void; onSave(value: { title: string; pillar: PillarId; owner: Owner }): void }) {
  const [title, setTitle] = useState("");
  const [pillar, setPillar] = useState<PillarId>("admin");
  const [owner, setOwner] = useState<Owner>("Alex");
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <form className="modal" onSubmit={(event) => { event.preventDefault(); onSave({ title, pillar, owner }); }}>
      <div className="modal-head"><div><p className="eyebrow">Local demo only</p><h2>Add an open loop</h2></div><button type="button" onClick={onClose} aria-label="Close">Close</button></div>
      <label>What needs attention?<input autoFocus required maxLength={240} value={title} onChange={(event) => setTitle(event.target.value)} /></label>
      <div className="field-grid">
        <label>Operating lane<select value={pillar} onChange={(event) => setPillar(event.target.value as PillarId)}>{pillarIds.filter((id) => id !== "archive").map((id) => <option key={id} value={id}>{id}</option>)}</select></label>
        <label>Owner<select value={owner} onChange={(event) => setOwner(event.target.value as Owner)}>{owners.map((value) => <option key={value}>{value}</option>)}</select></label>
      </div>
      <p>This item stays in this browser and is never sent to a server.</p>
      <button className="primary" disabled={!title.trim()}>Add local item</button>
    </form>
  </div>;
}

function Brand() {
  return <Link className="brand" href="/"><span>L</span><div><strong>LifeOps</strong><small>Command Center</small></div></Link>;
}

function NavLink({ entry, selected, compact = false }: { entry: (typeof nav)[number]; selected: ViewId; compact?: boolean }) {
  return <Link className={selected === entry.id ? "active" : ""} href={entry.href}><i>{entry.symbol}</i><span>{compact ? entry.short : entry.label}</span></Link>;
}

function formatTime(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(2026, 0, 1, hours, minutes));
}
