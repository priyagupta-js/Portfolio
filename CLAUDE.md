# CLAUDE.md: Portfolio redesign

Priya Gupta's portfolio, being rebuilt as Next.js + Tailwind (frontend) and FastAPI (backend) in one repo.

## Hard constraints (do not break)
- Live URL stays **https://priyagupta-js.github.io/Portfolio/** (it is on the resume).
- Project page → Next.js `basePath: "/Portfolio"`. Every internal link/asset must work under `/Portfolio/`.
  Use `next/link` and `next/image` (they apply basePath); for raw `<img src>` or `fetch` of public files, prefix with `process.env.NEXT_PUBLIC_BASE_PATH`.
- Static export only (`output: "export"`): no API routes, no server actions, no `next/image` optimization, no middleware.
- Do **not** modify or delete the legacy root files/folders (old HTML/CSS/JS site). `main` keeps serving them until go-live.
- The NVIDIA API key lives **only** in `backend/.env` / Render env vars. Never in frontend code or `NEXT_PUBLIC_*` vars.
- Backend CORS in production allows only `https://priyagupta-js.github.io`.
- Contact form uses the existing **Web3Forms** setup (public access key in `NEXT_PUBLIC_WEB3FORMS_KEY`).
- Blog section stays commented out until phase 2 of the product.

## Layout
```
frontend/        Next.js 15 (App Router, JS, src/), Tailwind v4, Vitest + Testing Library
  src/app/         routes (page.js, layout.js, globals.css)
  src/components/  UI sections from Portfolio_prototype.html
  src/data/        content (projects, skills, experience) as JS objects
  src/lib/         helpers (api client, basePath helper)
  public/          static assets (.nojekyll included)
backend/         FastAPI
  app/main.py      app + CORS
  app/config.py    settings from env (.env locally)
  app/routers/     health.py (GET /health); chat router added in build phase 3
  tests/           pytest
.github/workflows/deploy-frontend.yml   builds frontend/ only → GitHub Pages
```

## Commands
| Task | Command |
|---|---|
| Frontend dev | `cd frontend && npm run dev` → http://localhost:3000/Portfolio/ |
| Frontend tests | `cd frontend && npm test` |
| Frontend build (static) | `cd frontend && npm run build` → `frontend/out/` |
| Preview build with basePath | Copy `out/` into a folder named `Portfolio`, serve its parent: `mkdir -p ../.preview && rm -rf ../.preview/Portfolio && cp -r out ../.preview/Portfolio && npx serve ../.preview` → http://localhost:3000/Portfolio/ (serving `out/` directly breaks links) |
| Backend setup | `cd backend && python -m venv .venv && .venv/bin/pip install -r requirements-dev.txt` (Windows: `.venv\Scripts\pip`) |
| Backend dev | `cd backend && .venv/bin/uvicorn app.main:app --reload` → http://localhost:8000/health |
| Backend tests | `cd backend && .venv/bin/pytest -q` |

## Conventions
- JavaScript (not TypeScript) on the frontend; `@/*` import alias → `src/*`.
- Tailwind utility classes; design tokens (colors, fonts) defined in `globals.css` via `@theme`, taken from the prototype.
- One component per prototype section; content lives in `src/data/`, not hard-coded in JSX.
- Python: type hints, routers per feature, settings via `app/config.py` only.
- Every new route/component gets a test.

## Git and rollout
- All redesign work on branch `redesign`; `main` serves the current site.
- Go-live: merge to `main` → Settings → Pages → Source: **GitHub Actions** → run the workflow.
- Rollback: set Pages source back to "Deploy from a branch" (`main` / root).

## Build phases
1. Branch, folder structure, packages, CLAUDE.md  ← done
2. Full frontend from `Portfolio_prototype.html` (update its chat note: backend is FastAPI, not Node.js)
3. Backend (chat endpoint via NVIDIA API)
4. Unit tests; full testing
5. Deploy backend to Render
6. Integrate the chatbot project
7. Full testing
8. End-to-end testing

## Open items
- Chatbot integration: Python package installed into backend, or separate service the backend proxies to
- Which repo holds the NVIDIA key and runs on Render (portfolio backend, chatbot service, or both)
- Wake-up ping to `/health` on page load to hide Render cold start
