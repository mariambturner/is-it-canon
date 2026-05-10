# Is It Canon?

A local-first continuity archive for fiction writers and worldbuilders.

Is It Canon? helps you keep track of what is true inside a fictional universe: characters, places, rules, sources, claims, contradictions, exceptions, variants, and retcons.

## What It Does

- Create fictional worlds.
- Track entities such as characters, places, species, factions, objects, events, rules, motifs, and terms.
- Record canon claims and link them to sources.
- Run a canon check before adding a new scene or detail.
- Flag possible contradictions.
- View relationships in a graph and timeline.
- Export and import world backups as JSON.

## Local Development

```bash
npm install
npm run dev
```

## Test

```bash
npm test -- --run
```

## Build

```bash
npm run build
npm run preview
```

## Data Storage

The app stores worlds locally in the browser using IndexedDB. Export your worlds regularly if you want portable backups.

## Deployment

This app is designed to deploy to GitHub Pages at:

[https://mariambturner.github.io/is-it-canon/](https://mariambturner.github.io/is-it-canon/)

