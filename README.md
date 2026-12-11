# Ju-Jail SDK site

Static site for https://sdk.infrapilot.lat/ (Cloudflare Pages project `ju-jail-sdk`).

Package repository: https://github.com/JuruSysadmin/ju-jail-sdk

## Layout

- `index.html` — landing
- `docs/` — developer documentation
- `examples/` — navigable SDK examples
- `api/` — TypeDoc from the sibling [`sdk`](../sdk) repository

## Build

Requires the sibling checkout at `../sdk` (same parent directory):

```bash
(cd ../sdk && npm ci --ignore-scripts && npm run build)
npm run build
```

Deploy (when authorized):

```bash
npm run deploy
```
