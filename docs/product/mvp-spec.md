# Is It Canon? MVP Spec

## Purpose

Is It Canon? is a browser-based continuity archive for fictional worlds. It lets writers and worldbuilders record what is true, where that truth came from, what it connects to, and whether a new detail may contradict existing canon.

## MVP Goal

When a user invents a new fictional detail, they can quickly see the existing facts, sources, relationships, and possible contradictions that matter.

## Personas

- Novelist: needs timeline, character facts, family relationships, contradiction warnings, and source references.
- Tabletop GM: needs session sources, secrets and revealed facts, faction relationships, quick search, and pre-session canon checks.
- Worldbuilding artist: needs motifs, entity cards, illustration notes, and page-by-page continuity.
- Serial fiction writer: needs published canon, drafts, variants, and retcon tracking.

## Core Vocabulary

- World: a fiction project or setting.
- Entity: a character, place, species, faction, object, event, rule, motif, or term.
- Source: a chapter, scene, note, outline, session, illustration, or reference where a detail appears.
- Claim: a statement about the world.
- Structured fact: a claim expressed as subject, predicate, and object or value.
- Canon status: the current standing of a claim or record.
- Canon check: a review of a new idea against existing claims.
- Contradiction: a possible or confirmed conflict between claims.
- Exception: a condition under which a canon rule changes.
- Retcon: a deliberate revision of canon.
- Thread: a cluster of related claims, entities, and sources.

## MVP Includes

- Multiple fictional worlds.
- Entity, source, and claim libraries.
- Optional structured facts.
- Tags and search.
- Relationship links.
- Canon check wizard.
- Deterministic contradiction detection.
- Manual contradiction review workflow.
- Simple graph and timeline views.
- JSON export and import.
- GitHub Pages deployment.

## MVP Excludes

- Built-in AI analysis.
- Accounts or collaboration.
- Cloud sync.
- File uploads beyond JSON import.
- Mobile app packaging.
- Famous franchise sample data.

## Acceptance Criteria

- Users can create and reopen worlds after refresh.
- Users can create, edit, delete, and search entities, sources, and claims.
- Claim detail supports status, confidence, tags, source links, linked entities, scope, exception text, and optional structured fields.
- Canon checks show relevant claims and possible conflicts.
- The app flags single-value conflicts and can/cannot conflicts.
- Users can save canon check verdicts and create claims from checks.
- Users can review and resolve contradictions.
- Users can view a simple graph and timeline.
- Users can export and import valid world JSON.
- Invalid import data is rejected with readable feedback.
- Unit tests cover contradiction detection, relevance scoring, and import/export validation.

