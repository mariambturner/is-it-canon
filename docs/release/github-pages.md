# GitHub Pages Release Plan

## Local First

1. Finish the MVP locally.
2. Run `npm test -- --run`.
3. Run `npm run build`.
4. Preview the production build.
5. Commit the final local state.

## GitHub Repository

1. Create a GitHub repository named `is-it-canon`.
2. Push the local `main` branch.
3. Keep the repository private until the MVP is clean enough to publish.
4. Make the repository public at publish time.

## Pages Setup

1. Open repository settings.
2. Go to Pages.
3. Set source to GitHub Actions.
4. Push to `main` or manually run the deploy workflow.
5. Verify the deployed app at `https://mariambturner.github.io/is-it-canon/`.

## Production Verification

- Landing page loads.
- Demo world opens.
- Hash deep links work after refresh.
- Create, edit, and delete workflows persist.
- Export downloads valid JSON.
- Import accepts valid JSON and rejects invalid JSON.

## Main Site Link

After Pages is verified, add a portfolio card to `mariambturner.github.io` that links to:

```text
https://mariambturner.github.io/is-it-canon/
```

