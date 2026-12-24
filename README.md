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
- **Dataset Database Module:** built-in drag-and-drop direct upload module in `src/components/Database.tsx`, `src/lib/datasetParser.ts`, and `src/lib/datasetDb.ts`. Persists uploaded datasets (CSV, TSV, JSON, JSONL, SQL, XML, TXT, Parquet, XLSX, PDF, Images, Audio, Archives, or custom binary files) in browser `IndexedDB`. Set `VITE_DATASET_ENDPOINT` in `.env` to additionally sync uploads via multipart `POST` (`file` + JSON `metadata`) to a remote backend.
- **Contact Form Backend:** set `VITE_CONTACT_ENDPOINT` in `.env` (or repository environment variables) to a JSON POST endpoint (e.g., Formspree or a custom serverless API). When unset, the form validates inputs and transparently provides one-click email and clipboard brief export without faking delivery.

## GitHub Pages Deployment

The production build (`dist/`) is published to the `gh-pages` branch and served live via GitHub Pages.
