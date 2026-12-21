# Z Admin — super admin dashboard 1

The web dashboard for running the Z platform: accounts, company pages, every kind of user content, reports, support,
library, events, prices, announcements and the security audit log. It talks only to `z_building_backend`'s
super-admin API (`/api/v1/admin/`, `backoffice/` in the backend), which refuses everyone who is not an active
superuser.

Built on the reply24-admin stack (same component patterns), with its own design system taken from the Z app's visual
language (z_building_mobile `lib/core/theme.dart`): the striped green Z (`#43DE79`) with the "BUILDING CONNECTIONS"
wordmark, `#0B9444` for actions and the active state, white 18px-radius cards with a soft shadow on a neutral grey
canvas, soft-green icon tiles, grey pill chips that turn solid green when selected, filled inputs, IBM Plex Sans
Arabic. Arabic-first (RTL by default, English available), light and dark.

## Stack

| | |
|---|---|
| Build | Vite 5 + React 18 + TypeScript 5.8 (strict) |
| UI | Ant Design 6.1 (pinned) + Tailwind 3 for layout utilities; `src/styles/theme.css` is the Z design system |
| Data | axios (`src/config/api.ts`: JWT bearer, single-flight refresh with rotating refresh tokens) + TanStack Query |
| i18n | `src/localization/{ar,en}/<namespace>.json`, `useTranslation()` → `t('users.title')`; Arabic falls back to English, then the key |
| Icons / dates / toasts | react-icons (Feather), dayjs, sonner |

## Run

```bash
npm install
cp .env.example .env          # VITE_API_PROXY_TARGET: local backend (default) or the production API
npm run dev                   # http://localhost:5191
npm run build                 # tsc -b && vite build → dist/
npm run lint
```

The browser only calls `/api` on the dashboard's own origin; the Vite dev proxy (development), `vercel.json`
rewrites (Vercel) or `nginx.conf` (Docker) forward it to the backend. The backend therefore needs no CORS entry for
this app. Leave `VITE_API_URL` unset unless you deliberately call the API host directly.

Sign in with a super admin account (email or mobile number + password). Create the first one on the backend:
`python manage.py createsuperuser` (see the backend's DEPLOYMENT_GUIDE §12 for production). Further super admins
can be created from **Users → Add user → Super admin**.

## What each page does

| Page | Backend | Notes |
|---|---|---|
| Overview | `GET admin/dashboard/` | Totals, what needs attention (open reports, unanswered support, library review, unverified companies), 30-day chart |
| Users | `admin/users/` | Create (phone and/or email + password), edit every profile field, status, verified badge, phone verified (explicit only), super admin; set password and sign out everywhere (both end every session); delete = the app's own account deletion (deactivate + anonymize). Nobody can demote, deactivate or delete themselves |
| Companies | `admin/companies/` | Create for an owner, edit (logo/cover upload, lists), verify, suspend/reactivate, team members |
| Posts, Comments, Marketplace, Supply requests, Tenders, Jobs | `admin/<resource>/` | Moderation: filter, inspect, change status, hide (DELETE = the "removed" status, reversible), feature listings |
| Reports | `admin/reports/` | Remove the reported content (closes every open report on it) or dismiss |
| Support | `admin/tickets/` | Read, reply (the user gets an in-app notification), close / reopen |
| Library | `admin/library/` + app `POST /library/` | Publish / reject (with a note to the uploader); uploads by a super admin are published at once |
| Events, Prices, FAQ, Pages | `admin/<resource>/` | Full create / edit / delete; a price change records history and fires the users' price alerts |
| Announcements | `admin/broadcasts/` | In-app notification to every active account (or individuals / company accounts); history |
| Audit log | `admin/audit/` | Read-only trail of sign-ins, refusals, password and account changes and every dashboard action (`admin_action` + `meta.op`) |

### Public pages (no sign-in)

`/terms` and `/privacy` show the app's terms and privacy policy to anyone with the link, on the dashboard's own
domain. They read the public `GET /api/v1/pages/{terms|privacy}/` (the same pages the app opens, edited in **Pages**,
whose rows have a link to them), in Arabic by default; `?lang=en` opens them in English, and switching the language
keeps the link in step. Use them as the privacy policy URL in the App Store and Google Play listings, e.g.
`https://<dashboard host>/privacy?lang=en`. Like every path here they are sent with `noindex`, so search engines don't
list them; the store reviewers only need the link to open.

Every write is recorded server-side in the audit trail; the dashboard keeps no state of its own besides the session
(localStorage `zAdminAccess` / `zAdminRefresh`), the language (`zAdminLang`) and the theme (`zAdminTheme`).

## Deploy

* **Vercel:** import the repository as a Vite project. `vercel.json` rewrites `/api/*` to
  `https://z-building-backend.vercel.app/api/*` and every other path to `index.html`, and sets security headers.
  No environment variables are needed.
* **Docker:** `docker build -t z-admin . && docker run -p 8080:8080 z-admin` (nginx serves `dist/` and proxies `/api/`
  to the production API — edit `nginx.conf` for another backend).

Uploads go through the backend, so the backend's request size limit applies: on Vercel that is 4.5 MB per request
(company logos and event pictures fit; large library files do not — see the backend's DEPLOYMENT_GUIDE §12).

## Layout

```
src/
├── App.tsx                 providers + routes
├── config/                 api.ts (axios, refresh, error parsing), antdTheme.ts, queryClient.ts
├── hooks/                  useAuth, useTranslation, useRTL, useThemeMode, useAdminList, useApiMutation,
│                           useResource (makeAdminResource: list/detail/create/update/remove/actions),
│                           resources.ts (one resource per admin endpoint, reference data, bilingual helpers)
├── layout/                 AdminLayout, Sidebar, Header, navItems (menu)
├── components/common/      PageHeader, FilterPills, ActionModal, QueryErrorAlert, RequireAuth, StatusTag,
│                           EntityCells (person / company cells), FormFields (bilingual fields, image picker,
│                           user / company pickers)
├── components/charts/      TimeSeriesChart, BreakdownBars (dependency-free)
├── pages/<Feature>/        one folder per page; Content/ModeratedPage.tsx is shared by the six content pages;
│                           Legal/ holds the public /terms and /privacy pages (outside the sign-in)
├── localization/{ar,en}/   one JSON file per namespace (same keys in both)
├── types.ts                every API shape (mirrors backoffice/serializers.py)
└── utils/                  format, formErrors (backend field_errors → form fields), exportCsv, initials
```

## Brand

The logo is the app's striped Z: `src/components/brand/ZMark.tsx` is a vector copy of the app's `ZMarkPainter` (same
geometry; one even-odd path, so the stripes are holes and it works on any background). `ZMark` is the mark alone,
`ZLogo` the lockup (mark | divider | "BUILDING / CONNECTIONS", or `stacked` like the app's splash), and
`public/logo.svg` (favicon) is the same drawing. The login panel's backdrop (`BrandBackdrop.tsx`: towers and a
network on deep green) is the app's splash, drawn as SVG. Design tokens are in `src/index.css` (`--z-*`, the app's
`ZColors` / `ZRadius` / `zShadow`), Ant Design tokens in `src/config/antdTheme.ts`, and every component style in
`src/styles/theme.css`. The Overview hero photo (`public/brand/hero_build.png`) is the app's `assets/images/hero_build.png`.
