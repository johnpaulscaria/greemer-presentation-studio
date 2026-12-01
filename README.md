# Greemer Presentation Studio

Offline-first browser presentation viewer and slide organizer built around the supplied Greemer visual aid deck.

## Content preservation
- The source deck contains 14 slides.
- Slide artwork is displayed as images so product names, pharmaceutical text, claims, packaging and artwork are not rewritten or regenerated.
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

## Required original slide assets
The application expects 14 original PNG slide renders at:
`public/slides/slide-01.png` through `public/slides/slide-14.png`.

**The code has been committed, but the binary slide images and original PowerPoint still need to be added.** Download the prepared project archive from the ChatGPT conversation, extract it, and copy its `public/slides/` folder into this repository. The archive also contains a PDF preview. Do not substitute recreated or generated artwork for the supplied original slides.

## GitHub Pages
The Vite configuration uses a relative base for repository-subpath hosting. Build the `dist` folder and deploy it using GitHub Pages or another static host. Private-repository GitHub Pages availability depends on the account plan.

## Privacy
This repository is private. Keep the original deck and product assets private unless the company explicitly authorizes publication.
