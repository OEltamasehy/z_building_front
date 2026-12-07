# CLAUDE.md

Z Admin: the super admin dashboard of the Z platform (React 18 + Vite + TypeScript + Ant Design 6), on the
reply24-admin stack, with a design system taken from the Z app (`src/styles/theme.css`, tokens `--z-*` in `src/index.css`; logo in `src/components/brand/`). Read `README.md` first. Its only backend is `z_building_backend`'s
`/api/v1/admin/` (`backoffice/` there); the shapes are in `src/types.ts`, mirroring `backoffice/serializers.py`.

## Run

```bash
npm run dev      # :5191, /api proxied to VITE_API_PROXY_TARGET (default http://localhost:8000)
npm run build    # tsc -b && vite build — must stay clean
npm run lint
```

## Conventions

* Styling: reuse the `z-*` classes and tokens (cards, `admin-pill` chips, `Badge` / `StatusTag`, `ZAvatar`, `z-tile`) instead of one-off colours; check light + dark and RTL + LTR.
* Keep the reply24-admin patterns: `admin-page` → `PageHeader` → `admin-card` with `admin-toolbar` (`FilterPills` left,
  filters/search right) → antd `Table` with server pagination (`page`, `page_size`, `count`). Modals use
  `target: Row | 'new' | null`; detail views are `Drawer`s; deletes are `Popconfirm`s.
* API calls only through hooks: add a resource in `hooks/resources.ts` with `makeAdminResource(key, url)` and use its
  `useList / useDetail / useCreate / useUpdate / useRemove / useAction`. Never call axios from a component except
  for one-off endpoints that have no resource (keep those in the page and use `useApiMutation`).
* Every UI string goes through `t('namespace.key')`; add the key to both `localization/ar/<ns>.json` and
  `localization/en/<ns>.json`. Status labels live in `enums.status`, kinds in `enums.*`.
* Bilingual data: the API returns `<field>_ar` / `<field>_en`; display with `useBiField()`, edit with `<BiFields>`.
  Reference lists (cities, kinds, categories) come from `useReference()` — never hard-code them.
* Files go with `toPayload(values, { file })` (multipart; lists as JSON text). Backend field errors arrive as
  `field_errors`; map them with `applyFormErrors(form, error)`.
* The backend enforces every rule (super admin only, no self-lockout, phone verification never inferred); the UI
  only mirrors them. Don't add client-only permission logic.
* Don't commit, push or deploy without the user's explicit approval.
