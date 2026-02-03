# Smart Slide Client

React + TypeScript + Vite frontend for generating, previewing, downloading, and browsing AI-built slide decks. Uses Redux Toolkit for app state and talks to the FastAPI backend for generation and PPTX downloads.

## Features
- Upload a business PDF + sample PPTX, generate slides via backend AI.
- Preview slides and uploaded sources; navigate thumbnails.
- Download PPTX via backend `/api/v1/presentation/download` (supports base64 or stored media URLs).
- History view of generated decks (Redux-backed).

## Quick Start
1) Install deps:
```bash
npm install
```
2) Run dev server:
```bash
npm run dev
```
Vite defaults to `http://localhost:5173`.

## Backend Endpoints Used
- `POST /api/v1/presentation/generate` (legacy) or `POST /api/v1/presentation/generate/store` (stores media to Supabase and returns URLs).
- `POST /api/v1/presentation/download` – builds PPTX from the current spec and streams it back.

The API base is currently set to `http://localhost:8000` in `src/components/presentation/presentation-template.tsx`; update if your backend host/port changes.

## Environment
`smart_slide_client/.env.local` can override Vite envs if needed (e.g., `VITE_API_BASE`). Default code uses the hardcoded base above.

## Build
```bash
npm run build
```

## Notes
- Media rendering and PPTX export support both base64 `data_url` and external `url` fields on media objects.
- The client-side PPTX helper (`src/lib/export-pptx.ts`) remains for reference; downloads now use the backend exporter for fidelity.
