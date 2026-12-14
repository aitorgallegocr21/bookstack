# Phase 26: Reading Companion — Character, Place & Entity Relationship Graph

- **Status:** Planned (Draft Concept — Pending `/grill-me`)
- **Primary Goal:** Design and implement a **"Reading Companion"** (_Compañero_ in Spanish)—inspired by the open-source Android eBook reader **Liseur**—that builds an interactive relationship map of characters (people), places (cities/locations), and key proper nouns/entities in a book or saga, enhanced for BookStack's Local-First architecture.

---

## Reference Inspiration & Captured Ideas

- **Reference:** Open-source Android eBook reader **Liseur** (_"Compañero"_ / _"Companion"_ feature), which organizes and visualizes relationships between people, cities/places, and proper nouns encountered while reading.

### Proposed Capabilities & Enhancements to Explore

1. **Structured Entity & Relationship Model:**
   - Track categorized entities per book (and optionally linked across an entire saga): **Characters (People)**, **Places (Cities/Locations)**, **Organizations/Factions**, and **Key Proper Nouns / Concepts**.
   - Define typed, directional or bidirectional relationships between entities (e.g., _ally of_, _located in_, _sibling of_, _rival of_) with brief notes and first-appearance location (chapter/page/CFI).
2. **Interactive Relationship Graph & Glossary View:**
   - Visual relationship diagram/schema alongside a searchable, filterable glossary list accessible from both **Book Detail** and the integrated **eBook Reader (`/reader/:id`)**.
   - Mobile-first touch ergonomics (`320px+`) and full keyboard/a11y navigation.
3. **Spoiler-Safe Progress Filtering:**
   - Filter entities and relationships based on the reader's current page/chapter progress so revisiting the Companion mid-book never spoils later plot twists.
4. **Local-First Creation & Assisted Extraction:**
   - Fast manual creation/editing for physical, audio, and digital books, plus optional local/on-device entity extraction or assisted suggestions from attached eBooks or saved notes (strictly respecting `offlineMode` and Local-First privacy).
5. **Full Backup Portability & Settings Governance:**
   - Persist in IndexedDB with Zod validation and full `.ZIP`/JSON backup round-trip support, plus visibility/feature controls in `/settings` (Rule 11).

---

## Open Design Questions (For `/grill-me`)

- Graph rendering approach (lightweight SVG/Canvas force-directed or hierarchical layout with zero heavy dependencies).
- Scope of automatic vs. manual entity extraction (purely local heuristics/NER vs. manual-first with quick reader text selection).
- Saga-wide shared Companion view vs. per-book entity graphs.
