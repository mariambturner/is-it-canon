# AGENTS.md - Is It Canon?

## Project Identity

Is It Canon? is a creative writing and worldbuilding continuity app. It helps users track fictional canon, entities, sources, claims, relationships, contradictions, exceptions, variants, and retcons.

## Product Boundaries

- Keep all user-facing copy in a fiction, storytelling, archive, or worldbuilding frame.
- Do not add backend services unless explicitly requested.
- Do not add API keys or built-in AI calls for the MVP.
- Do not send user data to third parties.
- Keep the app local-first with JSON export and import.
- Use original demo worlds and sample data.

## Technical Stack

- React
- TypeScript
- Vite
- HashRouter
- IndexedDB through Dexie
- Zod
- Vitest
- Plain CSS

## UX Direction

The app should feel like a magical archive or field notebook while remaining clear enough for daily creative work.

Preferred language:

- canon
- draft
- disputed
- variant
- retconned
- apocryphal
- source
- claim
- contradiction
- exception
- archive
- world
- entity

## Testing

Add or update tests when changing:

- contradiction detection
- relevance scoring
- import and export validation
- database utilities

## Deployment

The app is hosted as a GitHub Pages project site at:

https://mariambturner.github.io/is-it-canon/

Vite base should be:

```text
/is-it-canon/
```

