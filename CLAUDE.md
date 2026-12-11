# Lextago — Project Guide

Lextago is a software studio's internal admin panel (CMS + leads pipeline), Bangkok.
**There is no public landing page:** `/` and `/{lang}` redirect to `/{lang}/admin` (→ sign-in without a session) in `proxy.ts`. The marketing-site sections/components below are legacy until removed.
Dark-first, story-driven marketing site with heavy motion; admin is a dark dashboard app.

- **Figma (source of truth):** https://www.figma.com/design/aMwbGREAfF9kSUwVftVuG3/Lexta-Go-Solution — file key `aMwbGREAfF9kSUwVftVuG3`
- **Read Figma only through `figma-console` MCP** (see [Figma workflow](#figma-workflow)).

---

## 1. Repo layout & stack

```
lextago/
├── docker-compose.yml     # postgres + backend + frontend (dev, with `watch`)
├── backend/               # Node + Express 5 + TypeScript (tsx watch) + TypeORM — clean architecture (§1b)
│   ├── src/server.ts
│   └── Dockerfile.dev
└── frontend/              # Next.js 16 (App Router, Turbopack) + React 19 + Tailwind v4
    ├── src/app/
    ├── AGENTS.md          # Next.js agent rules — READ IT. This Next.js differs from training data;
    │                      # check node_modules/next/dist/docs/ before using an API.
    └── Dockerfile.dev
```

| Part | Tech | Notes |
|---|---|---|
| Frontend | Next.js 16.5 (App Router, `src/`), React 19.3, Tailwind 4 (`@import "tailwindcss"`), React Compiler, `cacheComponents`, `partialPrefetching`, Redux Toolkit 2 + RTK Query, react-hook-form 7 + zod 4 | Path alias `@/*` → `src/*` |
| Backend | Express 5, TypeScript, `tsx watch`, TypeORM 1.x (`EntitySchema`, no decorators), dotenv, cors | CommonJS |
| DB | PostgreSQL 18 (Docker) | `DATABASE_URL` injected by compose |

### Running (dev)

```bash
docker compose watch          # builds + starts everything, syncs file changes
docker compose logs -f backend
docker compose down           # stop  (add -v to wipe DB volume)
```

| Service | URL | Notes |
|---|---|---|
| frontend | http://localhost:4001 | `/api/*` is rewritten to the backend (`API_PROXY_TARGET`, Docker: `http://backend:4000`) |
| backend | http://localhost:4000 | `PORT=4000`; `CORS_ORIGINS` defaults to `http://localhost:4001` |
| postgres | localhost:5432 | user/pass/db default `lextago` (override via root `.env`: `POSTGRES_USER/PASSWORD/DB`) |

Backend API so far: `GET /api/health`, `POST /api/leads` (`{name, email, scope, source?}`, public), `GET /api/leads?source=&stage=` (leads:view), `PATCH /api/leads/:id/stage` (`{stage}`, leads:manage).
Auth (`/api/auth`): `POST /login` (`{email, password, remember?}` → `{user, permissions}`), `POST /logout` (204), `GET /me` (→ `{user, permissions}` or 401), `POST /forgot-password` (`{email, locale?}` → always 202), `POST /reset-password` (`{token, password}`).
Projects (`/api/projects`, projects:view / projects:manage): `GET /?status=`, `GET /:id`, `POST /`, `PATCH /:id` (partial), `DELETE /:id` (204), `PUT /order` (`{ids}` = every id, new order), `POST /:id/cover` (multipart field `file`, PNG/JPG ≤5 MB), `DELETE /:id/cover`. Localized fields (`subtitle`, `category`, `summary`) are `{en, th, ru}` — `en` required, missing locales fall back to `en`.
Dashboard: `GET /api/dashboard?days=7|30|90` (dashboard:view) → lead totals + delta vs previous range, sources, daily series (Bangkok days), `recentLeads` (null unless the role has leads:view). Visitors and Fastwork orders are not tracked yet.
Uploads go to **Cloudflare R2** (`R2FileStorage`, S3 API) — set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL` in `backend/.env` (compose loads it via `env_file`). Stored URLs are full public R2 URLs. Without `R2_BUCKET` it falls back to `LocalFileStorage` (`UPLOAD_DIR`, served at `/api/uploads/*`) — dev only. The boot log prints `Upload storage: r2|local`.
Errors are always `{ error, code }` (+ `lockedUntil` on 423) — **the frontend translates by `code`**, never shows `error`.
Create the first user (no sign-up): `docker compose exec backend npm run user:create -- --email han@lextago.studio --name "Han Thamarat" --role owner` (omit `--password` to generate one).
Or set `INITIAL_USER_EMAIL` + `INITIAL_USER_PASSWORD` (+ optional `INITIAL_USER_NAME`, `INITIAL_USER_ROLE`, default `Owner`/`owner`) in `backend/.env`: on boot `SeedInitialUser` creates that user **only while the users table is empty** (no-op afterwards; remove the password from `.env` once signed in).

### 1b. Backend architecture (clean architecture, TypeORM)

Dependencies point inward only: `presentation → application → domain ← infrastructure`.

```
backend/src/
├── server.ts                 # boot: DataSource.initialize() (runs migrations) → createApp()
├── container.ts              # composition root — the ONLY place that news up concrete classes
├── config/env.ts             # typed env (PORT, DATABASE_URL, CORS_ORIGINS, DB_LOGGING)
├── domain/                   # pure TS: entities, value unions, repository interfaces (ports), DomainError
│   ├── lead/  Lead.ts · LeadRepository.ts (+ dashboard stats queries)
│   ├── project/  Project.ts (statuses, accents, PROJECT_LIMITS, slugify) · ProjectRepository.ts
│   ├── shared/  DomainError · Localized ({en,th,ru}) · DayRange (STUDIO_TIME_ZONE) · FileStorage (port)
│   ├── user/  User.ts (roles, LOGIN_POLICY, PASSWORD_POLICY) · UserRepository.ts · permissions.ts (Team & Roles matrix)
│   └── auth/  PasswordHasher · TokenService · PasswordReset(+Repository) · ResetLinkSender · SessionRevoker (ports)
├── application/              # use cases (one class, one `execute()`), input validation; depend on ports only
│   ├── lead/  CreateLead.ts · ListLeads.ts · MoveLeadStage.ts
│   ├── project/  List/Get/Create/Update/Delete/ReorderProjects · Upload/RemoveProjectCover · projectInput (validation)
│   ├── dashboard/  GetDashboard
│   ├── auth/  AuthenticateUser (lockout) · GetCurrentUser · RequestPasswordReset · ResetPassword
│   └── user/  CreateUser · passwordPolicy
├── infrastructure/
│   ├── database/ data-source.ts · schemas/*Schema.ts (EntitySchema mapping) · migrations/
│   ├── repositories/TypeOrm*Repository.ts   # implements domain ports
│   ├── storage/R2FileStorage.ts · LocalFileStorage.ts   # FileStorage adapters (picked in container.ts by env)
│   └── auth/  ScryptPasswordHasher · CryptoTokenService · ConsoleResetLinkSender · PgSessionRevoker · sessionStore
├── presentation/http/        # Express: app.ts, routes/, controllers/ (thin), middlewares/ (errorHandler, auth)
│   └── auth/  passport.ts (LocalStrategy → AuthenticateUser) · session.ts (cookie config)
└── cli/createUser.ts         # `npm run user:create`
```

**Auth rules (Passport):**
- Passport `local` strategy + `express-session`, sessions in Postgres table `sessions` (connect-pg-simple). Cookie `lextago.sid`: httpOnly, SameSite=Lax, `secure` in production; `remember: true` → 30-day cookie, else browser-session cookie. Env: `SESSION_SECRET` (required), `APP_URL` (reset links).
- Passport is only an adapter: the strategy calls the `AuthenticateUser` use case; lockout/password rules live in the domain/application, never in Passport callbacks or controllers. Uses its own `Authenticator` instance from `container.ts`, not the global `passport` singleton.
- Protect every admin route with `requirePermission(area, "view" | "manage")` from `middlewares/auth.ts` (or `requireAuth` when any signed-in user is fine). Areas and the role matrix live in `domain/user/permissions.ts` — mirror of Figma "Roles & permissions"; change it there, nowhere else. Public routes must be commented `// public`.
- Never return a `User` directly — use `toPublicUser()` (no hash/lockout fields). `/login` and `/me` return `permissionsFor(role)` so the UI can hide what the role can't use.
- Throw domain errors with a stable `code` (`new UnauthorizedError(msg, "invalid_credentials")`); `errorHandler` maps Validation 400 · Unauthorized 401 · Forbidden 403 · NotFound 404 · Conflict 409 · AccountLocked 423. Add new codes to the frontend `auth.errors` dictionary.
- Don't leak account existence: unknown email and wrong password give the same `invalid_credentials`; forgot-password always 202.
- Passwords: scrypt via `node:crypto` (no native deps), never trimmed, policy in `PASSWORD_POLICY`. Reset tokens: only the SHA-256 hash is stored, single use, 30 min; a reset unlocks the account and revokes all sessions.
- Reset links are logged by `ConsoleResetLinkSender` until a mail service exists — add an email adapter implementing `ResetLinkSender`, don't change the use case.

Rules:
- Domain never imports `typeorm`/`express`. ORM mapping lives in `infrastructure/database/schemas` as `EntitySchema` (decorators are avoided: `tsx`/esbuild can't emit decorator metadata).
- Use cases throw `ValidationError` / `NotFoundError`; `errorHandler` maps them to 400/404. Express 5 forwards async errors — no try/catch in controllers.
- TypeORM 1.x throws on `undefined` in `where` — build `where` objects from set filters only.
- New module = domain entity + port → use cases → `*Schema` + `TypeOrm*Repository` → controller + routes → wire in `container.ts` + register the schema in `data-source.ts` entities.
- File uploads: `singleUpload(maxBytes)` middleware (multer, memory) → use case gets bytes, checks the **real type by magic bytes** (never trust MIME/filename) and size, then stores via the `FileStorage` port. Never write files from a controller.
- Dashboard/stat days are calendar days in `STUDIO_TIME_ZONE` (Asia/Bangkok) — pass a `DayRange`, don't compute UTC midnights.
- `synchronize: false`. Schema changes only via migrations (auto-loaded from `migrations/`, applied on boot):
  `npm run migration:generate -- src/infrastructure/database/migrations/AddProjects` (needs Postgres on localhost:5432; uses `backend/.env`), `migration:run`, `migration:revert`, `migration:show`.

Watch behaviour: `src/` (and `frontend/public`) is synced live; `package.json`/lockfile changes rebuild the image; `next.config.ts` change restarts the frontend container. After adding a dependency, install on host (`npm i x` in the right folder) so the lockfile changes and the image rebuilds.

---

## 2. Component rules (MUST follow)

**Never hand-write the same UI twice. Build it once as a component, then reuse it.**

1. **No raw repeated primitives in pages.** Do not write `<input>`, `<button>`, `<textarea>`, `<select>`, badges, tags, cards, etc. inline in a page/section. Use (or create) the component in `src/components/ui/` and import it.
   - ❌ `<input className="rounded-xl border ..." />` inside `page.tsx`
   - ✅ `<Input label="Project scope" placeholder="e.g. Booking web app" />`
2. **Check before creating.** Before writing any UI, search `src/components/` for an existing component. Extend it with a prop/variant instead of copying it.
3. **Second use = extract.** If markup appears (or will appear) in 2+ places, extract it into a component immediately.
4. **Mirror Figma components 1:1.** Every Figma component / component set in §4 maps to exactly one React component. Figma variant properties become typed props (e.g. Figma `Variant=Primary|Accent|Secondary|Ghost` → `variant: "primary" | "accent" | "secondary" | "ghost"`). Hover/Focus states are CSS states, not props.
5. **Folder structure**
   ```
   src/components/
   ├── ui/        # primitives: Button, Input, Textarea, Tag, Badge, Toggle, Avatar, Icon, Logo…
   ├── cards/     # ServiceCard, ProjectCard, ProcessStepCard, StatCard, LeadCard…
   ├── sections/  # marketing page sections: Hero, Services, Work, Process, QuoteCta, Faq…
   ├── layout/    # Navbar, Footer, AdminSidebar, AdminTopbar, Container, Section
   ├── motion/    # Reveal, SplitText, Marquee, MagneticButton, CustomCursor…
   └── admin/     # admin-only composites: DataTable, KanbanColumn, EditDrawer…
   ```
   Pages (`src/app/**/page.tsx`) only compose sections/components and fetch data — no styling soup.
   Existing building blocks — reuse these first: `ui/` Button, Input (`endAdornment`), PasswordInput, Checkbox, TextLink, Notice (`tone`), Spinner, Tag, Accent, Eyebrow, SectionHeader, Container, CheckItem, Accordion, Logo/LogoMark (`variant: primary | ink`, `badge`), Icon (*Icon), FastworkPopup · `cards/` ServiceCard, ServiceIllustration, ProjectCard, ProcessStepCard, PackageCard, StatTile · `motion/` Reveal, Marquee, Pop, WaveText, ClipReveal, SlashConfetti, ScrollVelocity, ViewCaseCursor, PageTransition, SmoothScroll · `layout/` Navbar, Footer, AuthLayout, AdminShell (sidebar + mobile drawer), AdminSidebar, AdminTopbar (`title`, `subtitle`, `actions`) · `admin/` AuthBrandPanel, AuthFormHeader, AuthAltLink, WelcomeTitle, SignInForm, ForgotPasswordForm, ResetPasswordForm, AdminGuard, SignOutButton (`compact`), SidebarItem, Panel/PanelEmpty, DataTable (`columns`), LineChart, LeadSources, RecentLeadsTable, Greeting, DashboardView, ProjectsView, ProjectTable (drag + ↑/↓ reorder), ProjectEditor, EditDrawer, ImageUpload, ProjectThumb · `ui/` Toast + ToastProvider/`useToast()` (`toast.show({tone, title})`, mounted in `app/[lang]/layout.tsx`; use for save/publish/delete feedback), admin `ui/` Toggle, Avatar, Badge (`status`), SourceTag, Tabs, ProgressBar, InlineSelect, IconButton (`label` required), TagInput · `cards/` StatCard · helpers `lib/cn` (clsx + tailwind-merge), `lib/format` (`formatPrice`, `formatPrices`, `interpolate`), `lib/site` (URLs, `adminPaths`), `lib/api/errors` (`toApiError`, `errorMessage`), `lib/validation/*` (zod schemas). Copy lives in `src/i18n/dictionaries/*` (admin screens: the `admin` section, backend error codes in `admin.errors`); non-text data in `src/data/home.ts`, admin mappings/colors in `src/data/admin.ts`, sidebar items in `src/data/adminNav.ts`.
6. **Component API conventions**
   - TypeScript props, named export, one component per file (`Button.tsx`), `PascalCase`.
   - Forward native props (`...props`) and `ref` for form/interactive primitives; accept `className` and merge it.
   - Variants via a typed map (or `cva`) — never ad-hoc conditional class strings across files.
   - Accessible by default: `<label htmlFor>` on Input, `aria-expanded` on FAQ, focus-visible ring, keyboard support.
   - Server Component by default; add `"use client"` only for components that need state/effects/motion.
7. **Tokens only.** No hard-coded hex, font sizes or radii in components. Use the Tailwind theme tokens from §3 (defined in `globals.css` `@theme`) and the type utilities `text-display-xl … text-mono-tag`, `serif-accent`.
   - If you add a custom `text-*` utility, register it in `lib/cn.ts` (tailwind-merge `font-size` group) or `cn()` will strip it when a text color is also passed. Don't name utilities `text-*`/`accent-*` unless they are font sizes.
8. **Shared types/data** (services, projects, FAQ, Fastwork packages) live in `src/data/` or come from the backend — not hard-coded inside JSX.
9. **Forms = react-hook-form + zod.** Every form uses `useForm` with `zodResolver(schema)`; no hand-rolled `useState` per field, no native `required` validation (`noValidate` on the `<form>`).
   - Schemas live in `src/lib/validation/<feature>.ts` as **factories that take dictionary messages** (`signInSchema(t.validation)`), built with `useMemo` in the form, so errors are translated. Mirror backend limits (e.g. `PASSWORD_MIN` = backend `PASSWORD_POLICY`).
   - Wire fields with `{...register("field")}` on our `Input` / `PasswordInput` / `Checkbox` (they forward `ref`) and pass `error={errors.field?.message}`. Never a raw `<input>`.
10. **API calls = Redux (RTK Query). No `fetch`/axios in components, hooks or pages.**
    - One API: `src/store/api.ts` (`createApi`, `baseUrl: "/api"`, `credentials: "include"`). Each feature adds endpoints with `api.injectEndpoints` in `src/store/<feature>/<feature>Api.ts` and exports the generated hooks (`useLoginMutation`, `useMeQuery`…). Request/response types in `store/<feature>/types.ts`, mirroring the backend.
    - Cross-cutting client state (e.g. the signed-in session) is a slice in `store/<feature>/<feature>Slice.ts` fed by endpoint matchers; read it with selectors through `useAppSelector` / `useAppDispatch` from `store/hooks.ts` (never plain `useSelector`).
    - Use `providesTags` / `invalidatesTags` for refetching instead of manual refetch calls. In `onQueryStarted`, always catch `queryFulfilled` (it rejects on HTTP errors → unhandled rejection otherwise).
    - Errors: `toApiError(error).code` → translate with `errorMessage(t.errors, code)`. Never render the backend's English `error` text. New backend codes must be added to the dictionary.
    - The store is created per tree in `StoreProvider` (mounted in `app/[lang]/layout.tsx`) — never a module-level singleton.
    - Server components that need backend data later: add a server-side fetch helper in `src/lib/api/` (server-only), not RTK Query.
11. Backend mirrors the same idea: routes → controllers → use cases → repositories (see §1b); reuse validation helpers and repositories, don't duplicate queries/handlers.

---

## 2b. Languages (i18n) — MUST follow

Locales: **en** (default), **th**, **ru** — config in `frontend/src/i18n/config.ts`.

- Routes live under `src/app/[lang]/` (`/en`, `/th`, `/ru`). `src/proxy.ts` redirects un-prefixed paths using the `NEXT_LOCALE` cookie → `Accept-Language` → `en`.
- **No hard-coded UI text in components.** Every user-facing string goes in `src/i18n/dictionaries/en.ts`, and the same key must be added to `th.ts` and `ru.ts` (TypeScript fails the build if a key is missing — `Dictionary` is inferred from `en.ts`).
- Server components: `const t = (await getDictionary()).section` (`src/i18n/getDictionary.ts`, uses `next/root-params`). Locale: `await getLocale()`.
- Client components can't call `getDictionary()` — pass the strings they need as a prop typed `Dictionary["section"]` (see `BriefForm`, `FastworkPopup`).
- Non-translatable data (prices, colors, hrefs, brand names) stays in `src/data/home.ts`; its arrays line up by index with the dictionary arrays.
- **Currency follows the language:** en → USD, th → THB, ru → RUB (`localeMeta[locale].currency`). Store prices in **THB** (what Fastwork charges) and display with `formatPrice(thb, locale)`; in dictionary copy write `{price:1500}` and run it through `formatPrices(text, locale)`. Converted prices show `≈` plus the real THB charge (`fastwork.billedIn`). Rates: `THB_PER_UNIT` in `lib/format.ts` (approximate — update periodically). Decorative mock UIs (service illustrations) keep their ฿ values.
- Brand / product / project names (Lextago, Fastwork, Lae Lay Grill…) stay in English in every locale.
- Language switcher: `ui/LanguageSwitcher` (rounded-full dropdown) + `ui/Flag` (inline SVG flags — don't use emoji flags). Adding a locale = add it to `locales` + `localeMeta`, a dictionary file, a flag in `Flag.tsx`.
- Fonts: Sora / Instrument Serif have no Thai or Cyrillic; fallbacks (Inter, Noto Sans Thai, Noto Serif, Noto Serif Thai) are chained in the `--font-*` tokens. Thai headings get `letter-spacing: 0` and taller line-height via `:lang(th)` in `globals.css`.

---

## 3. Design foundations (Figma page "Design System" → `01 · Foundations`, node `4:355`)

> The file has **no Figma variables/paint styles** — values below are the documented primitives. Define them as Tailwind v4 `@theme` tokens in `frontend/src/app/globals.css`. Semantic names (`bg/`, `text/`, `border/`, `brand/`, `status/`) alias these; theme is **Dark** by default, Light by re-binding.

"Dark-first. Ink is the canvas, Indigo is the brand, Lime is the spark — used sparingly for focus & motion."

### Color primitives

| Ink | Hex | | Indigo | Hex |
|---|---|---|---|---|
| ink-950 | `#07080C` | | indigo-700 | `#3A2BD9` |
| ink-900 | `#0B0D14` | | indigo-600 | `#4B3BF5` |
| ink-800 | `#12151F` | | indigo-500 | `#5B4BFF` (brand primary) |
| ink-700 | `#1B1F2C` | | indigo-400 | `#7F72FF` (primary hover) |
| ink-600 | `#2A2F3F` | | indigo-300 | `#A9A1FF` |
| ink-500 | `#454B5E` | | indigo-100 | `#E6E3FF` |
| ink-400 | `#6B7185` | | **Lime** | |
| ink-300 | `#9CA1B2` | | lime-500 | `#C8F135` |
| ink-200 | `#C9CCD6` | | lime-400 | `#D6FF4A` (accent) |
| ink-100 | `#E7E8EE` | | lime-300 | `#E5FF8A` |
| **Paper** | | | **Status** | |
| paper-50 | `#FBFAF7` | | mint-500 | `#2FD9A0` (success / shipped) |
| paper-100 | `#F4F2EC` | | amber-500 | `#FFB020` (in progress) |
| paper-200 | `#E9E6DC` | | coral-500 | `#FF6B4A` (blocked / error) |

Semantic (dark) usage seen in components:
- `bg/canvas` ink-950 · `bg/surface` ink-900 · `bg/raised` ink-800
- `border/subtle` ink-700 · `border/default` ink-600
- `text/primary` paper-50 · `text/secondary` ink-300 · `text/muted` ink-400 · `text/disabled` ink-500
- `brand/primary` indigo-500 (hover indigo-400) · `brand/accent` lime-400
- Status tint backgrounds = status color @ 16% opacity, text = full color (indigo-400 for "New").

### Typography

Fonts: **Sora** (display/headings) · **Inter** (UI/body) · **JetBrains Mono** (tags/eyebrows/code) · **Instrument Serif Italic** (accent words, e.g. "moves", "ship.", "together"). Load via `next/font`.

| Style | Font | Size / Line | Tracking |
|---|---|---|---|
| Display/XL | Sora SemiBold | 112 / 108 | -5px |
| Display/L | Sora SemiBold | 80 / 82 | -3.5px |
| Heading/H1 | Sora SemiBold | 56 / 62 | -2px |
| Heading/H2 | Sora SemiBold | 40 / 48 | -1.5px |
| Heading/H3 | Sora Regular | 28 / 36 | -1px |
| Heading/H4 | Sora SemiBold | 20 / 28 | -0.5px |
| Body/L | Inter Regular | 20 / 32 | -0.2px |
| Body/M | Inter Regular | 16 / 26 | 0 |
| Body/S | Inter Regular | 14 / 22 | 0 |
| Label/M | Inter SemiBold | 15 / 20 | 0 |
| Label/S | Inter Medium | 13 / 18 | 0 |
| Mono/Tag | JetBrains Mono Medium | 12 / 16 | 6% (uppercase) |
| Accent/Serif XL | Instrument Serif Italic | 120 / 108 | -2px |

Build a `<Text variant="h2">` / heading components or Tailwind utilities for these — don't restate font sizes per element.

### Spacing & radius

- Spacing (4pt grid): `4 8 12 16 24 32 48 64 96 128`
- Radius: `sm 8` · `md 12` · `lg 20` · `xl 28` · `2xl 40` · pills `999`
- Desktop frame 1440; sections use 80px side padding, 120px vertical padding, 56px gap between header and content. Navbar max width 1280.

---

## 4. Component inventory (Figma ↔ code)

Page "Design System" → `02 · Components (Dark)` (node `4:493`), plus "Admin Panel" → `Admin Components` (node `5:1168`).

| Figma component (node) | Variants / props | Spec | Code component |
|---|---|---|---|
| **Button** `4:530` | Variant: Primary · Accent · Secondary · Ghost; State: Default · Hover | Pill r999, h56, pad 8/8/8/24, gap 12, label Label/M + round arrow chip on the right. Primary bg indigo-500 (hover indigo-400), text white, chip lime. Accent bg lime-400, text ink-950, chip ink. Secondary 1px border ink-600, transparent (hover bg ink-800). Ghost no bg (hover ink-800). Hover: arrow `→` swaps to `↗`, bg fills from left. | `ui/Button` (`variant`, `size`, `href` → renders Link) |
| **Tag** `4:537` | State: Default · Active | Pill, pad 10/18, Mono/Tag uppercase with leading dot. Default 1px ink-600 border; Active bg+border lime-400, text ink-950. | `ui/Tag` (`active`) |
| **Badge** `4:550` | Status: New · In progress · Shipped · Blocked | Pill h26, pad 4/10, Label/S, dot + text; bg = status @16%. | `ui/Badge` (`status`) |
| **Input** `4:559` | State: Default · Focus | Label (Label/S ink-300) + field 8px gap; field text Body/M; placeholder ink-400; radius md; focus = indigo-500 ring. | `ui/Input`, `ui/Textarea` (`label`, `error`, `hint`) |
| **Navbar** `4:561` | — | 1280×72 pill, bg ink-900 @72% + backdrop-blur 24, border ink-700. Logo lockup · links (Services, Work, Process, Insights, About — Label/M ink-300) · `EN / TH` mono · Primary Button "Get started". | `layout/Navbar` |
| **Card/Service** `4:580` | — | 400×460, r28, bg ink-900, border ink-700, pad 12/12/32/12, gap 20. Illustration on top, eyebrow `01 — SERVICE` (mono lime), title H3, body ink-300. | `cards/ServiceCard` |
| **Illustration/Service** `7:5366` | Service: Web App · Business System · Mobile & UX/UI | 376×240 r20 animated mini-UIs. | `cards/ServiceIllustration` (`service`) |
| **Card/Project** `4:590` | — | 560 wide, cover (r28) + title H4 + meta Body/S ink-400 + Tag. Lime "View case ↗" pill. | `cards/ProjectCard` |
| **Card/Process Step** `4:607` | — | 440×392 r28, pad 32, gap 24. Big number Instrument Serif 72 indigo-400, title H3, body, mini key/value table. | `cards/ProcessStepCard` |
| **FAQ Item** `4:633` | State: Closed · Open | 800 wide, bottom border ink-700, pad 28/0. Question Sora SemiBold 20; `+` icon circle → `–` on lime when open. | `ui/Accordion` / `sections/FaqItem` |
| **Marquee** `4:634` | — | Lime band, h96, Sora SemiBold 40 ink-950 items separated by `✦`. | `motion/Marquee` (`items`, `speed`, `direction`) |
| **Popup/Fastwork** `6:1711` | Theme: Light · Dark | 760×150 sticky bottom-center card: avatar, "Available now on Fastwork", sub text, "Let's chat" button. | `ui/FastworkPopup` (`theme`) |
| **Logo/Mark** `4:154…4:163` | Primary · Ink · Lime · Paper | "L" + forward slash. Min 24px; clear space = slash height; slash only Lime or Indigo. | `ui/Logo` (`variant`, `lockup`) |
| **Logo/Lockup** `4:174`, `4:181` | On Dark · On Light | Mark + "lextago" Sora + "SOFTWARE STUDIO" mono. Min width 120px. | `ui/Logo lockup` |
| **Admin/Sidebar Item** `5:1179` | State: Default · Active | 228×44 r12, pad 10/12, gap 12, icon + Label/M + lime count badge. Active bg indigo-500 (16% in component, solid in screens). | `admin/SidebarItem` |
| **Admin/Sidebar** `5:1180` | — | 260 wide, bg ink-900, groups OVERVIEW / WEBSITE CONTENT / SYSTEM (mono labels), Fastwork availability card + toggle, user footer. | `layout/AdminSidebar` |
| **Admin/Topbar** `5:1264` | — | h80, title H3 + subtitle, search with `⌘K`, bell, Primary Button. | `layout/AdminTopbar` |
| **Admin/Stat Card** `5:1277` | — | 272×180 r20, bg ink-900, pad 24, label + delta chip, value Sora 56, caption. | `cards/StatCard` |

Components implied by screens but **not** yet Figma components — still build them once and reuse:
`Toggle/Switch`, `Avatar`, `SearchInput`, `Tabs` (All · Published · Draft), `FilterChip` (All sources / Website …), `SourceTag` (WEBSITE / FASTWORK / INSTAGRAM / REFERRAL), `DataTable`, `KanbanColumn` + `LeadCard`, `EditDrawer`, `ImageUpload`, `ProgressBar` (lead sources), `LineChart`, `SectionHeader` (eyebrow + title with serif accent word + subtitle), `Eyebrow`, `Checklist`.

---

## 5. Pages & screens

### Page "Design" → `Home · Desktop 1440` (node `4:647`, 1440×8270)

| # | Section (node) | Content | Uses |
|---|---|---|---|
| 01 | Hero `4:648` | Navbar; pill "Available on Fastwork now · ★ 5.0 · 4 clients rehired"; headline "We craft software that *moves* business"; sub copy; service tags (WEB APP, BUSINESS SYSTEM, MOBILE APP, UX/UI DESIGN); CTAs "Get started" (Primary) + "Hire on Fastwork" (Secondary); floating cards (REVENUE +38%, STATUS Shipped ✓, `<Lextago go={true} />`); showcase strip of project images. | Navbar, Tag, Button |
| 02 | Client logos `4:729` | "TRUSTED BY TEAMS AT" + Northwind, Fleetly, Kinfolk, Siam Pay, Datawave, Orbit Labs (marquee). | Marquee |
| 03 | Services `4:737` | "WHAT WE DO — Products built to *ship.*" 3 service cards: Web App Development, Business Systems, Mobile Apps & UX/UI. "All services" ghost button. | SectionHeader, ServiceCard, ServiceIllustration, Button |
| 03b | Hire on Fastwork `5:1099` | "Hire us safely on *Fastwork.*" stats (5.0★, 7 orders, 4 rehired, 5+ yrs) + 3 packages: Web Application from ฿4,000 (Most booked, indigo card), UX/UI Design ฿4,500, IoT + Live Dashboard ฿1,500. "Book on Fastwork". | StatItem, PackageCard, Button |
| 04 | Work `4:780` | "SELECTED WORK — Let the work *speak.*" 2×2 project cards: Lae Lay Grill, Community Hub, THE AJ EXPLORER, WHITE.EED. | ProjectCard, Tag |
| 05 | Marquee band `4:860` | Two rotated lime tracks: Web App ✦ Business System ✦ Mobile App ✦ UX/UI Design. | Marquee |
| 06 | Process `4:885` | "A simple process, *made for you.*" 01 Tell us your idea · 02 Scope & design · 03 Build & launch. | ProcessStepCard |
| 07 | Quote CTA `4:937` | Indigo panel "Have a project in mind? Let's build it together." checklist (5 items) + "Quick brief" form: Your name, Email, Project scope, "Send brief" (Accent). → posts to backend leads API. | Input, Button, Checklist |
| 08 | Testimonial `4:981` | Quote by Nattaya K., COO Fleetly Logistics. | Testimonial |
| 09 | FAQ `4:990` | 5 questions (project length, price, maintenance, preparation, editing content). | SectionHeader, FAQ Item |
| 10 | Final CTA + Footer `4:1023` | "Let's build *together*" + "Start your project"; footer: lockup, MENU, CONTACT (hello@lextago.studio, +66 2 000 0000, Bangkok, Fastwork @webdevelopments), SOCIAL, © 2026. | Button, Logo, Footer |
| — | Popup Fastwork `6:1712` | Sticky bottom-center. | FastworkPopup |

### Page "Design" → `Motion Spec` (node `4:1059`)

Global: easing **ease-out-expo `cubic-bezier(0.16,1,0.3,1)`**; durations fast 200ms / base 450ms / slow 800ms / reveal 1100ms; stagger 60–80ms; **respect `prefers-reduced-motion` → fades only**. Lenis smooth scroll (lerp 0.1). Page transitions: indigo panel wipes up 600ms with logo mark centered. Buttons: arrow circle slides → and swaps to ↗, bg fills from left.

- **Hero:** navbar slides down (y −24→0); headline split by line+word, masked rise (y 110%→0, 1100ms, stagger 70ms); serif "moves" fades+skews in last, lime underline draws; pill dot pulses (scale 1→1.8, 2s loop); glow follows cursor (parallax 0.04); floating cards bob ±8px on 6s sine, tilt to cursor.
- **Showcase strip:** GSAP ScrollTrigger scrub 1, translate X −20% as hero scrolls out; cards scale 0.92→1.
- **Client logos:** infinite marquee 40s linear, duplicated track, grayscale→white on hover, pause on hover.
- **Services:** header fades up (y 40→0, 800ms); cards stagger 80ms; hover lifts −6px, visual scales 1.06, lime block slides 12px, border → brand/primary.
- **Service illustrations:** Web App chart line draws (dashoffset 1.2s), KPIs count up, cursor glides to "Deployed" chip; Business System dashed lines flow (2s loop), DB pulses, modules float ±4px; Mobile pen path draws, "Han" cursor drifts, phone tilts −6°→0° on hover.
- **Work:** custom lime "View case ↗" cursor pill (lerp 0.15); cover clip-path `inset(100% 0 0 0)`→`inset(0)`; hover inner screen tilts 4°.
- **Marquee band:** two tracks rotated −3° / +2°, opposite directions, speed & skew (≤6°) react to scroll velocity.
- **Process:** section pins 200vh; progress line 0→100%; steps activate in turn (opacity .4→1, number turns lime); mini rows type in; badge flips New → Ready → Shipped.
- **Quote CTA:** panel scales 0.94→1 + radius 80→40; checklist ticks pop (scale 0→1, back-out, stagger 90ms). Submit: button → "Sending…" spinner → "Brief sent! ✓" lime + confetti of 12 slashes.
- **Testimonial:** word-by-word reveal (opacity .15→1, scrubbed).
- **FAQ:** height auto-animate 450ms ease-out-expo; "+" rotates 45° into "–", icon bg → lime.
- **Final CTA:** "together" letters wave once; magnetic button (0.3× within 80px); footer logo slash rotates 360° on hover.
- **Fastwork popup:** slides up (y 120→0, 700ms) 4s after load or at 40% scroll; photo pops (scale .6→1); online dot pulses; ✕ hides for 7 days (localStorage); "Let's chat" → `https://fastwork.com/user/webdevelopments`; mobile full-width, photo 72px.

**Animation library: Motion (Framer Motion) — `import { motion, … } from "motion/react"`** (v15; `motion` loads layout/drag code lazily, exit animations load with `AnimatePresence`).

- Shared easing/durations live in `src/lib/motion.ts` (`EASE_OUT_EXPO`, `DURATION`, `STAGGER`) — never inline other curves.
- `MotionProvider` (in `app/[lang]/layout.tsx`) sets `reducedMotion="user"`: transforms are skipped for reduced-motion users, fades remain. Don't add per-component reduced-motion checks.
- Reusable motion components in `src/components/motion/`: `Reveal` (fade-up on enter, `delay` in ms, optional `scale` / `radius` for panels), `ClipReveal` (clip-path wipe), `Pop` (back-out scale-in), `WaveText` (grapheme wave, Thai-safe), `SlashConfetti` (mount to fire), `ScrollVelocity` (skew + speeds up inner CSS animations on fast scroll), `ViewCaseCursor` (lime cursor pill over `data-cursor="view-case"`), `PageTransition` (indigo wipe; trigger with `navigateWithWipe(href)` — used by the language switcher), `SmoothScroll` (Lenis, lerp 0.1, anchors respect `scroll-margin-top`), `HeroHeadline` (split-word rise + serif accent + underline draw), `ScrollWords` (scrubbed word reveal), `Magnetic`, `PointerParallax` (`shift` / `tilt` to cursor), `ProcessTrack` (200vh pinned sequence + progress + step activation; pins only via the `pin:` custom variant = ≥1024px wide and ≥800px tall), `Marquee`. Use these before writing new motion code.
- Enter/exit UI (dropdowns, accordion panels, popups) uses `AnimatePresence`.
- Motion components are client components — keep sections as server components and wrap only the animated part.
- Simple infinite loops (marquee, pulse dot, float bob, dashed lines) stay as CSS keyframes in `globals.css` — cheaper than JS.
- Each locale is its own root-layout tree (Next keeps the old one hidden), so cross-locale navigation **remounts** client components — `PageTransition` hands its state over via a module flag.
- Not implemented yet: Process mini rows typing in / badge New → Ready → Shipped, service-illustration count-ups.

### Page "Admin Panel" (node `5:1167`)

Shared shell: `AdminSidebar` (Dashboard, Leads & Briefs, Fastwork Orders · Projects, Services & Pricing, Insights / Blog, Testimonials, FAQ, Media Library · Team & Roles, Settings; Fastwork availability toggle; user "Owner") + `AdminTopbar`. Build as `src/app/admin/layout.tsx`.

- **Admin · Dashboard** `5:1370` — greeting + date; 4 StatCards (New leads 12 +33%, Website visitors 4,820 +18%, Fastwork orders 7 ★5.0, Earned on Fastwork ฿18.8K); "Leads & visitors" line chart (30 days); "Lead sources" progress bars (Website form 42%, Fastwork 33%, Instagram 17%, Referral 8%); "Recent leads & briefs" table (Client, Service, Budget, Source, Status); "Fastwork orders" list.
- **Admin · Leads Pipeline** `6:1732` — source filter chips + pipeline value / win rate; Kanban columns New brief · Contacted · Proposal sent · Won; LeadCard = source tag, name, service, budget, timestamp, `⋯` menu; "+ Add lead".
- **Admin · Projects (CMS)** `6:2146` — tabs All/Published/Draft; table (drag handle, thumbnail, title+subtitle, category, status badge, featured toggle, updated); right "Edit project" drawer: cover upload (PNG/JPG 1600×1000 ≤5MB), Title, Slug, Figma/live link, Tags, "Feature on homepage" toggle, Save draft / Publish (Accent).

Implied data model (Postgres): `leads` (client, service, budget, source, status, stage, notes, created_at), `projects` (title, slug, subtitle, category, status draft/published, featured, cover_url, link, tags, sort_order), `services`, `fastwork_packages`, `fastwork_orders`, `testimonials`, `faqs`, `posts`, `media`, `users` (roles). Homepage content (Work, Services, FAQ, Testimonials) is read from these tables.

### Admin app (built: shell, Dashboard, Projects)

- `(app)/layout.tsx` = `AdminGuard` → `AdminShell`. Pages render their own `AdminTopbar` + content via a client `*View` component (RTK Query). Routes: `/[lang]/admin` (Dashboard), `/[lang]/admin/projects` (`?new=1` opens the create drawer), `/[lang]/admin/settings` (language switcher lives here, not in the sidebar; the nav item has no `area` = any signed-in role).
- **Sidebar** items come from `data/adminNav.ts` (`area` = permission; items without `href` are unbuilt → dimmed "Soon"). Add a screen = page + `href` there + `adminPaths` entry.
- **Dashboard:** one range filter (7/30/90) above everything scopes all numbers. Visitors / Fastwork stat cards show "Soon — not connected" until those modules exist. Chart = single series (no legend), crosshair + keyboard + hidden table.
- **Projects:** tabs filter client-side; reorder only on "All" (API needs every id). Featured toggle + reorder are optimistic in `projectsApi`. Editor: EN/TH/RU tabs for localized fields (EN required), cover staged locally and uploaded on save, two-click delete (no `window.confirm`).
- Covers render with `next/image` `unoptimized` (they come from R2/any host) via `ProjectThumb`; no accent → gradient.
- Never read the clock during render in a client component that can prerender (Next `blocking-prerender-current-time-client`) — `Greeting` only reads it once a session exists (browser only).
- Scrollable overlays (drawers, sidebar) need `data-lenis-prevent` (Lenis smooth scroll runs on the window).
- Not built yet: topbar search + notifications, sidebar Fastwork availability card, leads pipeline, other CMS screens.

### Admin auth (built)

Routes under `src/app/[lang]/admin/`: `(auth)/sign-in`, `(auth)/forgot-password`, `(auth)/reset-password` (layout = `AuthLayout`, noindex) and `(app)/…` (layout = `AdminGuard` + `AdminShell`).
- `proxy.ts` redirects admin pages (except `PUBLIC_ADMIN_PAGES`) to sign-in with `?next=` when the `lextago.sid` cookie is missing — optimistic only; `AdminGuard` confirms via `GET /api/auth/me`, and the API enforces permissions.
- Layouts must always render `{children}` (Next instant-navigation validation) — guards hide content, they don't replace it.
- Read search params in client forms at submit time (`window.location.search`) or inside `<Suspense>`; `useSearchParams` outside Suspense breaks prerendering with `cacheComponents`.
- Hide UI the role can't use with `useAppSelector((s) => selectCan(s, "leads", "manage"))` — but the backend is the real check.
- Sign-in greeting "Welcome back, {name}" uses the last signed-in first name from localStorage (`lib/lastSignIn`).

### Other pages

- **Cover** (`0:1`): `Logo System` `4:153` (mark meaning: "L" + forward slash = code path always moving forward), `Cover · Lextago Software Studio` `4:208`.
- **Fastwork Portfolio** (`7:2527`): 1600×1000 marketing shots of the site/admin/brand — reference only, not built.

---

## 6. Figma workflow

- **Always use the `figma-console` MCP** (`mcp__figma-console__*`), not the official Figma MCP, to read this file. Requires Figma Desktop with the Desktop Bridge plugin running in "Lexta Go Solution".
- Start with `figma_get_status`, then `figma_navigate` to the file URL with `lock: true` (several Figma files are open on this machine).
- Inspect with `figma_execute` (use `getNodeByIdAsync`, `getMainComponentAsync` — sync APIs fail with dynamic-page access) and `figma_capture_screenshot` on the node IDs listed above. Text styles: `figma_get_text_styles`. Components: `figma_search_components`.
- Figma output is a **reference**: implement with the project's components and tokens (§2–§4), not by pasting absolute-positioned markup.
- Do not modify the Figma file unless explicitly asked.

---

## 7. General conventions

- TypeScript strict everywhere; no `any` without a reason.
- Content languages: EN / TH / RU — see §2b.
- Prices are stored in Thai Baht and shown in the locale's currency via `formatPrice()` — see §2b.
- Images via `next/image`; fonts via `next/font`.
- Keep this file updated when adding components, tokens or pages.
