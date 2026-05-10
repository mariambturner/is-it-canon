# Data Model

## Storage Shape

The IndexedDB database stores normalized tables for worlds, entities, sources, predicates, claims, relationships, canon checks, and contradictions. Export combines those normalized tables into a single `WorldExport` package.

## Core Types

- World: project metadata, tags, archive status, timestamps.
- Entity: named fictional object with type, aliases, descriptions, status, tags, and optional timeline order.
- Source: chapter, scene, note, session, illustration, or other origin record.
- Predicate: reusable structured-fact predicate with kind, cardinality, and conflict group.
- Claim: source-linked natural language claim with optional structured fact fields.
- Relationship: edge between two entities, optionally backed by a claim or source.
- CanonCheck: saved review of a new detail.
- Contradiction: possible or confirmed conflict between claims.

## Export Schema

`WorldExport` contains:

- `schemaVersion: "0.1.0"`
- `exportedAt`
- `appName: "Is It Canon?"`
- `world`
- `entities`
- `sources`
- `predicates`
- `claims`
- `relationships`
- `canonChecks`
- `contradictions`

## Seeded Predicates

- species
- home
- appearance
- can
- cannot
- parent of
- sibling of
- located in
- member of
- exception to
- life status

## Validation Rules

- Every imported package must match schema version `0.1.0`.
- Every record must belong to the exported world.
- IDs must be strings.
- Status and enum values must be recognized.
- Missing optional fields are normalized to empty arrays or blank text where needed.

