# Bid Buddy (V1 web)

Auction fee calculator: work out your max bid from a budget, or the total cost of a hammer price, with your auction house's fees.

React + Tailwind CSS single page app, installable as a PWA and works offline.

Live: https://jnahumphreys.github.io/bid-buddy/

## V1 scope

- **Calculator**: Max bid / Total cost, keypad and Quick bid pad, Fees sheet (optional fee switches), Breakdown sheet.
- **Manage fees**: create, edit and delete fees (Percentage, Fixed amount, Tax on hammer; Add tax and Optional switches).
- **Settings**: currency, tax name and rate, storage status, install button.

Built from the Bid Buddy Design system (Inter, Paper / Cream / Ink / Orange palette, concentric radii). Tokens live in `src/index.css`.

## Offline and storage

- Service worker (vite-plugin-pwa / Workbox) precaches the app, so it runs offline after the first visit.
- Data (fees, settings, calculator state) is stored in IndexedDB.
- The app calls `navigator.storage.persist()` (Storage API) so the browser won't evict it. Settings shows whether it's granted.

## Develop

```sh
npm install
npm run dev        # local dev server
npm test           # fee maths tests
npm run build      # production build in dist/
```

Pushing to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

## Contributing and releases

Branching, conventional commits, versioning and releases are described in [CONTRIBUTING.md](CONTRIBUTING.md). Changes are listed in [CHANGELOG.md](CHANGELOG.md).
