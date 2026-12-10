# BookStack Product & Architecture Roadmap (Phases 23–26)

> **Single Source of Truth for Upcoming Milestones:** This document captures the strategic product vision and sequencing for **upcoming phases only**. Detailed ideas, open questions, and future atomic specifications live inside each phase folder under `docs/tasks/`. Completed phases are pruned from this roadmap upon completion and archived in [`docs/TASKS.md`](TASKS.md).
>
> **Pre-Phase Protocol:** Before breaking down any phase below into atomic `task-X.Y-*.md` specifications, run a focused `/grill-me` alignment pass with the user to finalize design details and priorities.

---

## 1. Strategic Sequencing

```mermaid
flowchart LR
  P23["Phase 23: Final Hardening & Optimization"] --> P24["Phase 24: Metadata, Synopsis, Notes & Quote Cards"]
  P24 --> P25["Phase 25: Reading Gamification (XP & Levels)"]
  P25 --> P26["Phase 26: Reading Companion (Entity Graph)"]
```

---

## 2. Upcoming Phases Overview

### [Phase 23: Final Hardening, DevTools Remediation, Bundle Halving & Architecture Consolidation](tasks/phase-23-final-hardening-and-optimization/index.md)

- **Status:** In Progress (9 Atomic Tasks Ready — Target `v2.10.0`)
- **Summary:** Full 8-pillar hardening sweep after Phases 19–22—eliminating all DevTools warnings (Zod `jitless` CSP, 19 form `id`/`name` fields, `foliate-js` sandbox + eBook Same-Origin XSS sanitizer, timer violations), halving the initial bundle (`1.37 MB` $\to$ `< 750 kB`) via Zod tree-shaking + pure Lucide SVG data + lazy locale + `@defer`, enforcing ZIP decompression & Zod schema bounds, migrating to IndexedDB v4 (`ebookMetadata`) with ACID batching & complete Factory Reset, decomposing 10 monoliths & unifying book form modals, completing Rule 11/`/about`/PWA installability parity, and upgrading `.agents/skills/periodic-project-hardening/SKILL.md`.

### [Phase 24: Smart Book & Saga Metadata, Dedicated Synopsis, Unified Notes/Quotes & Quote Cards](tasks/phase-24-metadata-synopsis-notes-and-quote-cards/index.md)

- **Status:** Planned (Draft Concept)
- **Summary:** Smarter book metadata matching + new external saga metadata lookup, dedicated `Book.synopsis` field separated from personal notes, unified reading notes/quotes/bookmarks, direct "Currently Reading" Dashboard shortcut to Book Detail, Home random quote/note recall widget, and local Canvas PNG Quote Card export.

### [Phase 25: Reading Gamification — XP, Levels, Literary Ranks & Milestones](tasks/phase-25-reading-gamification-xp-and-levels/index.md)

- **Status:** Planned (Draft Concept)
- **Summary:** Opt-in, data-derived reading progression system (XP, levels, literary ranks, and milestones) rewarding real reading habits without punitive mechanics, governed via `/settings` and `reducedMotion`.

### [Phase 26: Reading Companion — Character, Place & Entity Relationship Graph](tasks/phase-26-reading-companion-entity-graph/index.md)

- **Status:** Planned (Draft Concept)
- **Summary:** Interactive **"Reading Companion"** (_Compañero_ in Spanish)—inspired by the open-source Android reader **Liseur**—mapping relationships between characters, places, and key proper nouns per book/saga with spoiler-safe progress filtering and Local-First portability.
