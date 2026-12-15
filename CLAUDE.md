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
  src/data/content.json    ALL text/content shown on the site, grouped by section. Edit content here only.
  src/data/*.js            thin adapters: read content.json, export per-section constants
                           (+ findAnswer, validateContact, asset() on file paths). No text here.
  src/components/
    layout/                Nav (header + mobile drawer), Footer
    hero/                  Hero, HeroTitle (word reveal), AudienceSwitch
    chat/                  ChatWidget (states, bubble drag, answers: chips → chat.qa, typed → backend), ChatPanel, ShippedCard
    work/                  Showcase (sticky stage), Chapter, scenes/ (orgMind, Orbit, OCEAN, AgentFlow)
    sections/              Process, Experience, Services, Skills, About, Contact, Blog (not shown yet)
    ui/                    Icon (lucide by name), SimpleIcon (brand logos), Buttons (ResumeLink, IntentLink, CtaButton)
    providers/UIProvider   toast() + contact-form intent shared across sections
    effects/PageEffects    scroll reveal (.rv) + cursor spotlight (.spot)
  src/hooks/               useScrollFrame (rAF-throttled scroll), useMediaQuery
  src/lib/                 asset() adds /Portfolio to public file paths; wait(); chatApi.js (askChat, toHistory, wakeBackend)
  src/__tests__/           page, content, chat, chatApi, contact tests (backend calls use a mocked fetch)
  public/assets/           resume/Priya_Gupta_Resume.pdf (DEMO), images/priya-gupta.png (PLACEHOLDER)
backend/                   FastAPI
  app/main.py              app + CORS + routers
  app/config.py            settings from env (.env locally), incl. chatbot settings
  app/routers/             health.py (GET /health), chat.py (POST /chat: rate limit, 503 on failure)
  app/chatbot/             the chatbot, self-contained (no imports from app.routers)
    schemas.py             ChatRequest/ChatResponse, LLMVerdict (JSON the model must return), length caps
    knowledge.py           content.json → plain-text knowledge (professional sections only, placeholders removed, facts labelled by icon e.g. MapPin → Location); cached loader (path or URL)
    prompt.py              system prompt (in/out-of-scope lists, first-person voice, few-shot examples, JSON output) + message list
    guard.py               regex pre-filter: small_talk() → greeting / thanks / goodbye (whole message only); classify() → personal / off_topic (incl. prompt injection); no LLM call when matched
    llm.py                 NVIDIA client (OpenAI-compatible, nvext.guided_json, retry without it) + parse_verdict
    ratelimit.py           in-memory sliding window (per IP + global)
    service.py             flow: small talk → pre-filter → drop refused turns from history → knowledge → LLM → verdict → polite fixed reply for refusals; logs each request
  scripts/eval_chat.py     asks the REAL model a fixed list of questions, prints PASS/FAIL per answer/refusal (spends credits)
  tests/                   pytest; fixtures/content.json is a small copy of the real shape; FakeLLM in conftest.py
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
| Chatbot eval (real NVIDIA API) | `cd backend && .venv/bin/python -m scripts.eval_chat` (after changing the prompt, model or content) |

## Conventions
- JavaScript (not TypeScript) on the frontend; `@/*` import alias → `src/*`.
- **Design source of truth:** `Portfolio_prototype.html`. Its CSS is ported 1:1 into `src/styles/` (class names unchanged), so components use those class names, not Tailwind utilities. This keeps the UI pixel-identical (verified by screenshot diff).
- **Tailwind** loads theme + utilities only, **without preflight** (the prototype relies on browser defaults). Use utilities for new UI; prototype colours are exposed as `bg-surface`, `text-muted`, `text-iris`, etc.
  If a prototype class name collides with a Tailwind utility, exclude it with `@source not inline("name")` in `globals.css` (currently: `grow`).
- **Content lives in `src/data/content.json`**; components only render it (via the `src/data/*.js` adapters). No user-visible strings in components. Placeholders still to fill are marked `[...]`. `content.test.jsx` checks the wiring.
- **Icons:** lucide-react pinned to 0.460.0 (same as prototype; keeps GitHub/LinkedIn icons). Data files name icons as strings; register new names in `components/ui/Icon.jsx`. Brand logos: simple-icons via jsDelivr CDN (`SimpleIcon`).
- **Fonts:** `@fontsource-variable/bricolage-grotesque` (headings) and `figtree` (body), self-hosted via npm.
- **Client components** (`"use client"`) only where there is state, effects or browser APIs; static sections stay server components.
- Animations that depend on scroll use `useScrollFrame`; all respect `prefers-reduced-motion` (CSS + scene code jump to final state).
- Public files (`<img>`, PDF links) must use `asset("/assets/...")`; next/image is not used.
- Python: type hints, routers per feature, settings via `app/config.py` only.

## Chatbot
- **Method:** no RAG. The whole professional part of `content.json` (~1.5k tokens) goes in the system prompt on every request. Revisit RAG only if the blog (phase 2) adds long content.
- **Scope control, in layers:** (1) only public, professional content reaches the model: never add personal details to `content.json`; (2) `guard.py` pre-filter; (3) system prompt rules; (4) the model returns `{in_scope, refusal, answer, sections}`; (5) the backend never shows the model's words for a refusal: `refusal=personal` → `CHAT_PERSONAL_REPLY`, `off_topic` (or missing) → `CHAT_OFF_TOPIC_REPLY`, unparseable output or empty answer → `CHAT_UNCLEAR_REPLY`. All are polite and first person.
- **Small talk:** a message that is *only* a greeting, thanks or goodbye ("hi", "thanks!", "bye") gets `CHAT_GREETING_REPLY` / `CHAT_THANKS_REPLY` / `CHAT_GOODBYE_REPLY` with no LLM call (`in_scope: true`). Greeting + question, and "how are you?" / "who are you?", go to the LLM, which the prompt tells to reply warmly.
- **Location, languages, work setup** are public (hero.meta / about.facts) and in scope; only the *exact* home address is personal. A new fact icon needs a label in `_FACT_LABELS` (knowledge.py) or the model sees an unlabelled value.
- **History hygiene:** refused exchanges (question + fixed reply) are dropped before the LLM call, so earlier refusals don't make the model refuse valid questions.
- **Logs:** each request logs `chat source=prefilter|llm in_scope=… refusal=… q=…`; unparseable model output logs a warning with the raw text. Use these to see why a question was refused.
- **Single source of truth:** the bot reads `frontend/src/data/content.json`, so editing site content updates the bot (after `CONTENT_CACHE_SECONDS`). New sections in `content.json` must be added to `build_knowledge()` to reach the bot.
- **API contract:** `POST /chat` `{message (≤500 chars), history: [{role: user|assistant, content}] (≤10)}` → `{reply, in_scope, sources: [{label, href}]}`. `sources` uses the same section ids as `chat.qa` pills. 422 invalid input, 429 rate limit, 503 not configured / NVIDIA or content unavailable → the widget shows `chat.fallback` (contact link).
- **Voice:** first person as Priya, to match the pre-written `chat.qa` answers.
- **Frontend (`ChatWidget`):** suggestion chips and typed text that exactly matches a `chat.qa` question (case/punctuation ignored) use the pre-written answer, with no API call. Everything else goes to the backend with the last 6 messages as history (greeting, typing and fallback bubbles excluded). Any error, timeout (25 s) or missing `NEXT_PUBLIC_API_URL` shows `chat.fallback`. `/health` is pinged on mount to start waking Render. Caps in `lib/chatApi.js` mirror `backend/app/chatbot/schemas.py`: change both together.
- Local dev: backend `ALLOWED_ORIGINS` must include `http://localhost:3000` (it's in `backend/.env.example`).
- Tests never call NVIDIA: inject `FakeLLM` (router tests override `get_chat_service`) or `httpx.MockTransport`.
- Every new component gets a test; jsdom shims live in `vitest.setup.js`.

## Environment variables
| Variable | Where | Notes |
|---|---|---|
| `NEXT_PUBLIC_WEB3FORMS_KEY` | `frontend/.env.local` + GitHub repo Actions **variable** | Public Web3Forms access key (same as the old site) |
| `NEXT_PUBLIC_API_URL` | `frontend/.env.local` + Actions variable | Backend URL, no trailing slash needed (local: `http://localhost:8000`; production: the Render URL). Baked in at build time: change it → rebuild. Empty → chat shows the fallback |
| `NVIDIA_API_KEY`, `ALLOWED_ORIGINS` | `backend/.env` / Render | Server-only. Without the key, `/chat` returns 503 |
| `NVIDIA_MODEL`, `NVIDIA_GUIDED_JSON`, `NVIDIA_BASE_URL`, `NVIDIA_TIMEOUT_SECONDS` | `backend/.env` / Render (optional) | Defaults: `meta/llama-3.3-70b-instruct`, `true`, `https://integrate.api.nvidia.com/v1`, `30` |
| `CONTENT_SOURCE`, `CONTENT_CACHE_SECONDS` | `backend/.env` / Render (optional) | Path or URL of `content.json`. Empty = `../frontend/src/data/content.json`. Cache 600 s |
| `CHAT_RATE_LIMIT_PER_MINUTE`, `CHAT_GLOBAL_LIMIT_PER_MINUTE`, `CHAT_HISTORY_TURNS` | `backend/.env` / Render (optional) | Defaults: `10` per IP, `60` total, `6` turns |
| `CHAT_PERSONAL_REPLY`, `CHAT_OFF_TOPIC_REPLY`, `CHAT_UNCLEAR_REPLY`, `CHAT_GREETING_REPLY`, `CHAT_THANKS_REPLY`, `CHAT_GOODBYE_REPLY`, `LOG_LEVEL` | `backend/.env` / Render (optional) | Fixed reply texts (defaults in `config.py`); log level default `INFO` |

## Git and rollout
- All redesign work on branch `redesign`; `main` serves the current site.
- Go-live: merge to `main` → Settings → Pages → Source: **GitHub Actions** → run the workflow.
- Rollback: set Pages source back to "Deploy from a branch" (`main` / root).

## Build phases
1. Branch, folder structure, packages, CLAUDE.md  ← done
2. Full frontend from `Portfolio_prototype.html`  ← done (search/command menu removed; chat uses pre-defined answers in `data/chat.js`)
3. Backend (chat endpoint via NVIDIA API)  ← done (`app/chatbot/`, `routers/chat.py`, 71 pytest tests)
4. Unit tests; full testing  (still to do: one manual run against the real NVIDIA API to check `guided_json` works with the chosen model)
5. Deploy backend to Render
6. Integrate the chatbot into `ChatWidget`  ← done (`lib/chatApi.js`; chips stay pre-written; typed questions → `POST /chat`; `/health` wake-up ping; contact fallback on errors)
7. Full testing
8. End-to-end testing

## Open items
- Replace placeholders: demo resume PDF, placeholder photo, `[Company name]`, AgentFlow problem/build text, Orbit ISS / OCEAN results, other freelance clients
- Render: if the service's root directory is `backend/` and `frontend/` isn't readable there, set `CONTENT_SOURCE` to the raw GitHub URL of `content.json` (branch `main` after go-live)
- Rate limiting is in memory: fine for one Render instance; it trusts the first `X-Forwarded-For` entry, which a client can spoof, so the global limit is the real cost cap
- Fill the `[...]` placeholders: the bot skips them, so e.g. the current employer is unknown to it until `[Company name]` is filled

## Decisions
- Chatbot is a module inside this backend (`app/chatbot/`), not a pip package or a separate service: one Render service, one cold start, one place for the NVIDIA key. The folder imports nothing from `app.routers`, so it can become its own package later unchanged.
