# KOTLIN STUDIO

**Ideas into Digital Experiences.**

Official website for **KOTLIN STUDIO** — an independent technology and digital innovation studio building digital products, websites, applications, custom software, AI-powered solutions, and automation systems.

## Stack

- **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **Vite**
- **Lucide Icons**

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Customization

- **Brand, email, socials & copy:** edit `src/data/site.ts`
- **Selected Work (projects):** append or update entries in `src/data/projects.ts`
- **Dataset Database Module:** `src/components/Database.tsx` + `src/lib/localDatasetStore.ts` + `src/lib/datasetParser.ts`. Displays published datasets from `public/datasets/manifest.json` and lets you protect direct uploads/edits/deletes behind a simple password prompt (`src/components/OwnerAuthModal.tsx`). Uploaded datasets persist in browser `IndexedDB`.
- **Contact Form Backend:** set `VITE_CONTACT_ENDPOINT` in `.env` (or repository environment variables) to a JSON POST endpoint (e.g., Formspree or a custom serverless API). When unset, the form validates inputs and transparently provides one-click email and clipboard brief export without faking delivery.

## GitHub Pages Deployment

The production build (`dist/`) is published to the `gh-pages` branch and served live via GitHub Pages.
