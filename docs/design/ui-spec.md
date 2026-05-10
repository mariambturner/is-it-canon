# UI Spec

## Visual Direction

The interface should feel like an archive desk for strange fictional worlds: warm paper, ink, brass, index cards, small glyphs, and clear daily-use controls. The app should be magical without becoming decorative or slow to scan.

## App Shell

- Left sidebar: brand, world switcher, navigation links, and settings.
- Top bar: current world, primary action, compact stats, and search entry.
- Main content: route-specific work area with dense but readable panels.
- Cards use restrained borders, light shadows, and 8px radius or less.

## Routes

- Landing: app name, short premise, Create World, Open Demo World, Import Backup.
- Worlds: world cards with counts, last updated, open/export/archive actions.
- World Home: stats, quick actions, recent records, open review items, entity counts, tags.
- Entities: filters for type, status, tags, search; cards show aliases, tags, counts.
- Entity Detail: header, descriptions, claims, sources, relationships, contradictions, timeline appearances.
- Sources: filters and source cards with excerpt, linked entities, and cited claims.
- Claims: filters and claim cards with status, confidence, structured fact summary, sources, exceptions.
- Claim Detail: readable claim, source links, related entities, structured fact, supersession.
- Canon Check: multi-step workspace for input, entity selection, relevant canon, conflicts, and decision.
- Contradictions: filterable review list with resolution controls.
- Graph: SVG network of entities and relationship edges.
- Timeline: ordered event entities, date-in-world records, and scoped claims.
- Settings: export, import, backup, reset demo, delete current world, and local data note.

## Components

- StatusBadge
- EntityTypeBadge
- TagPill
- EmptyState
- ConfirmDialog
- EntityCard
- SourceCard
- ClaimCard
- ContradictionCard
- SearchBox
- GraphCanvas

## Microcopy

- The archive found older truths that may matter.
- This detail is not contradicted by canon.
- This looks possible, but the archive is uncertain.
- A former truth is stirring.
- This claim has no source yet.
- This rule has an exception.
- This contradiction has been marked intentional.

