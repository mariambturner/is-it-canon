# Interaction Spec

## Create, Edit, Delete

- Entity, source, and claim libraries use inline editor panels.
- Edits save immediately after form submit.
- Delete actions require confirmation.
- Empty states offer the next useful action.

## Canon Check Wizard

1. User enters a new detail or scene idea.
2. User selects involved entities and tags.
3. App scores existing claims and shows the top relevant records.
4. User can optionally draft a structured claim to test.
5. App shows possible contradictions from deterministic rules.
6. User chooses a verdict and writes reviewer notes.
7. User can create a new claim from the check.

## Contradiction Review

- Contradictions can be open, intentional, resolved, ignored, or need more context.
- Review cards show severity, involved claims, explanation, and resolution notes.
- Resolution notes persist and can link to a new claim.

## Import And Export

- Export current world downloads a JSON file matching schema version `0.1.0`.
- Import validates JSON before writing records.
- Invalid imports show a readable error and do not modify existing records.
- Reset demo restores the original Glass Orchard seed.

## Empty And Error States

- No worlds: offer Create World, Open Demo World, and Import Backup.
- No records in a library: explain what belongs there and show an add action.
- Missing linked records: show "Record no longer found" instead of crashing.
- Import failure: show the first validation error and keep the current archive unchanged.

