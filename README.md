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
- **Dataset Database Module (Owner-Only Uploads):** public read-only catalog (`src/components/Database.tsx`, `src/lib/githubDatasetStore.ts`, `src/lib/datasetParser.ts`) backed by `datasets/manifest.json` and `datasets/files/` on the `gh-pages` branch. Visitors can browse, preview, and download datasets; only the verified GitHub repository owner (`by-sachin` with `Contents: Read and write` fine-grained PAT) can unlock **Owner Access** to upload (up to 25 MB per file), edit metadata, or delete datasets. The token stays solely in browser `sessionStorage` and is never stored in code or the repository. Future `gh-pages` deploys should preserve the `datasets/` directory.
- **Contact Form Backend:** set `VITE_CONTACT_ENDPOINT` in `.env` (or repository environment variables) to a JSON POST endpoint (e.g., Formspree or a custom serverless API). When unset, the form validates inputs and transparently provides one-click email and clipboard brief export without faking delivery.

## GitHub Pages Deployment

The production build (`dist/`) is published to the `gh-pages` branch and served live via GitHub Pages.
