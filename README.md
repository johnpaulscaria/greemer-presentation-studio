# Greemer Presentation Studio

Offline-first browser presentation viewer and slide organizer built around the supplied Greemer visual aid deck.

## Content preservation
- The source deck contains 14 slides.
- Original slide artwork is displayed as images so product names, pharmaceutical text, claims, packaging and artwork are not rewritten or regenerated.
- The editor manages slide order, labels and image assignment; it is not a native PowerPoint object editor.

## Features
- Slide thumbnail navigation
- Reorder, duplicate, delete and add slides
- Replace slide artwork from a local image
- Fullscreen presentation with Left/Right, Space and Escape keyboard controls
- Browser-local autosave and JSON backup
- PWA service worker and offline caching

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## GitHub Pages
This repository is configured to build the Vite application and deploy the generated `dist/` directory using the GitHub Actions workflow in `.github/workflows/pages.yml`. The Vite base path is relative to support repository-subpath hosting.

## Privacy
The repository is public. Publish or share the original slide assets only with the company's authorization.
