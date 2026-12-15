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
frontend/                  Next.js 15 (App Router, JS, src/), Tailwind v4, Vitest + Testing Library
  src/app/
    layout.js              fonts, metadata, theme script (no dark/light flash), <UIProvider>
    page.js                the one page: sections in prototype order
    globals.css            Tailwind theme + utilities (no preflight) and imports of src/styles/*
  src/styles/              prototype CSS split per section, same order; responsive.css loads last
  src/data/                ALL text/content: site, hero, chat, process, projects, experience,
                           services, skills, about, contact. Edit content here only.
  src/components/
    layout/                Nav (header + mobile drawer), Footer
    hero/                  Hero, HeroTitle (word reveal), AudienceSwitch
    chat/                  ChatWidget (states, bubble drag, answers), ChatPanel, ShippedCard
    work/                  Showcase (sticky stage), Chapter, scenes/ (orgMind, Orbit, OCEAN, AgentFlow)
    sections/              Process, Experience, Services, Skills, About, Contact, Blog (not shown yet)
    ui/                    Icon (lucide by name), SimpleIcon (brand logos), Buttons (ResumeLink, IntentLink, CtaButton)
    providers/UIProvider   toast() + contact-form intent shared across sections
    effects/PageEffects    scroll reveal (.rv) + cursor spotlight (.spot)
  src/hooks/               useScrollFrame (rAF-throttled scroll), useMediaQuery
  src/lib/                 asset() adds /Portfolio to public file paths; wait()
  src/__tests__/           page, chat, contact tests
  public/assets/           resume/Priya_Gupta_Resume.pdf (DEMO), images/priya-gupta.png (PLACEHOLDER)
backend/                   FastAPI
  app/main.py              app + CORS
  app/config.py            settings from env (.env locally)
  app/routers/             health.py (GET /health); chat router added in build phase 3
  tests/                   pytest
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
- **Design source of truth:** `Portfolio_prototype.html`. Its CSS is ported 1:1 into `src/styles/` (class names unchanged), so components use those class names, not Tailwind utilities. This keeps the UI pixel-identical (verified by screenshot diff).
- **Tailwind** loads theme + utilities only, **without preflight** (the prototype relies on browser defaults). Use utilities for new UI; prototype colours are exposed as `bg-surface`, `text-muted`, `text-iris`, etc.
  If a prototype class name collides with a Tailwind utility, exclude it with `@source not inline("name")` in `globals.css` (currently: `grow`).
- **Content lives in `src/data/`**; components only render it. Placeholders still to fill are marked `[...]`.
- **Icons:** lucide-react pinned to 0.460.0 (same as prototype; keeps GitHub/LinkedIn icons). Data files name icons as strings; register new names in `components/ui/Icon.jsx`. Brand logos: simple-icons via jsDelivr CDN (`SimpleIcon`).
- **Fonts:** `@fontsource-variable/bricolage-grotesque` (headings) and `figtree` (body), self-hosted via npm.
- **Client components** (`"use client"`) only where there is state, effects or browser APIs; static sections stay server components.
- Animations that depend on scroll use `useScrollFrame`; all respect `prefers-reduced-motion` (CSS + scene code jump to final state).
- Public files (`<img>`, PDF links) must use `asset("/assets/...")`; next/image is not used.
- Python: type hints, routers per feature, settings via `app/config.py` only.
- Every new component gets a test; jsdom shims live in `vitest.setup.js`.

## Environment variables
| Variable | Where | Notes |
|---|---|---|
| `NEXT_PUBLIC_WEB3FORMS_KEY` | `frontend/.env.local` + GitHub repo Actions **variable** | Public Web3Forms access key (same as the old site) |
| `NEXT_PUBLIC_API_URL` | `frontend/.env.local` + Actions variable | Backend URL (used from phase 3) |
| `NVIDIA_API_KEY`, `ALLOWED_ORIGINS` | `backend/.env` / Render | Server-only |

## Git and rollout
- All redesign work on branch `redesign`; `main` serves the current site.
- Go-live: merge to `main` → Settings → Pages → Source: **GitHub Actions** → run the workflow.
- Rollback: set Pages source back to "Deploy from a branch" (`main` / root).

## Build phases
1. Branch, folder structure, packages, CLAUDE.md  ← done
2. Full frontend from `Portfolio_prototype.html`  ← done (search/command menu removed; chat uses pre-defined answers in `data/chat.js`)
3. Backend (chat endpoint via NVIDIA API)
4. Unit tests; full testing
5. Deploy backend to Render
6. Integrate the chatbot project
7. Full testing
8. End-to-end testing

## Open items
- Replace placeholders: demo resume PDF, placeholder photo, `[Company name]`, AgentFlow problem/build text, Orbit ISS / OCEAN results, other freelance clients
- Chatbot integration: Python package installed into backend, or separate service the backend proxies to
- Which repo holds the NVIDIA key and runs on Render (portfolio backend, chatbot service, or both)
- Wake-up ping to `/health` on page load to hide Render cold start
