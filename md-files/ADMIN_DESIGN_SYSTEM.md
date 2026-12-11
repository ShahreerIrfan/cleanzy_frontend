# Cleenzy Admin — Design System

> Persistent UI instructions for Codex. Apply to all new or redesigned admin pages. The approved Bookings page is the visual baseline, not a layout to copy blindly.

## 1. Source of truth

- Use the approved design in `asset/reference/approved-bookings-design.webp` and `asset/reference/original-render.png`.
- Read `asset/README.md`, `asset/styles/design-tokens.json`, and relevant parts of `asset/styles/bookings.css` when establishing or changing the design system.
- Reuse the implemented Bookings page, shared admin shell, existing components, project font, and theme. Do not recreate them for every page.
- Reuse assets under `asset/images/`, `asset/icons/`, and `asset/decorations/`. Resolve their actual public/import paths using the project convention; for Next.js, `public/asset/` can be served as `/asset/`.
- If a later page-specific reference is supplied, apply its approved layout while retaining the shared Cleenzy identity. Explicit new user instructions override these defaults; do not propagate one-off page changes globally without approval.

## 2. Visual direction

Create a modern, premium, light, green-and-white cleaning-service admin UI. It should feel like real operational software, not a marketing banner or a generic template.

- White surfaces, near-white neutral canvas, deep navy text, fresh green accents, restrained pastel green details.
- Clean alignment, compact information density, clear hierarchy, generous but efficient whitespace.
- Use cleaning photography and botanical decoration selectively to make the UI distinctive. Keep decorative imagery away from table data and controls.
- Use subtle shadows, thin low-contrast borders where needed, and modest corner radii. Avoid heavy outlines, glassmorphism, dark gradients, excessive pills, huge cards, bright multicolor decorations, and oversized illustrations.
- Never use the full reference screenshot as a UI background. Render text, controls, and data as real components.

## 3. Design tokens

Reuse the canonical tokens from `asset/styles/design-tokens.json` or their existing shared theme equivalents. Do not create conflicting page-level palettes.

| Token | Default |
| --- | --- |
| Primary green | `#078521` |
| Dark green | `#006B1C` |
| Bright green | `#229C18` |
| Heading / text | `#122238` |
| Secondary text | `#536275` |
| Surface | `#FFFFFF` |
| Canvas | `#F6F8F7` |
| Border | `#E7EEEA` |
| Soft green | `#E6F6E7` |
| Table header | `#F2F7F3` |
| Optional schedule accent | `#6941D7` / `#EDE8FD` |
| Warning | `#C77D00` / `#FFF4DF` |
| Danger | `#DC2626` / `#FDEBEA` |
| Card shadow | `0 5px 18px rgba(21,52,30,.055)` |

Primary button: existing approved green treatment or `linear-gradient(105deg, #229C18, #006B1C)`. Secondary buttons: white or soft green. Destructive actions: semantic red. Use color sparingly; status labels must remain readable without color. Darken semantic foregrounds if needed for WCAG AA contrast.

### Typography and spacing

- Use the existing approved project font; fallback: `Inter, Arial, sans-serif`. Do not import a new font unnecessarily.
- Page title: `clamp(32px, 3.5vw, 56px)`, weight 700–750, tight line height. Compact titles may be 28–36px on utility/detail pages.
- Section title: 18–22px, weight 600–700. Body/table: 14px. Labels/secondary text: 12–13px. Metric value: 28–34px, bold. Keep typography consistent across pages.
- Desktop sidebar: 216px; topbar: 64px; content padding: 24px; panel/card gap: 14–16px. Use a 4/8px-based spacing rhythm where practical.
- Card/panel radius: 14px; controls/buttons: 8px; status pills and avatar circles may be fully rounded.
- Control height: around 40px; data row height: around 52px, expanding only for real content. Reuse existing shell dimensions if the approved implementation differs slightly.

## 4. Shared admin shell

- Keep one shared sidebar and topbar across all admin routes. Preserve navigation structure, logo, active route, permissions, location selector, search, notifications, and admin profile behavior.
- Sidebar: white, original Cleenzy logo, compact outline icons, soft green active item with dark green text and optional thin left accent. Use `asset/images/sidebar-leaves.webp` as subtle bottom decoration only when it does not overlap navigation.
- Topbar: white, clean horizontal alignment, subtle divider. Do not invent controls that do not exist.
- Prefer the project's original brand logo over the extracted raster in `asset/images/cleenzy-logo.png` when available.
- Do not duplicate headers, navigation, or page titles. A page redesign must not unintentionally change other pages.

## 5. Page composition

### List and management pages

Use this order when relevant:
1. Page heading, short description, optional primary action and small contextual label.
2. Optional compact summary cards for meaningful operational counts.
3. Search, filters, sorting or contextual tabs.
4. Main data table/list, row actions, and pagination.

For principal module landing pages, the approved Bookings-style hero can use `asset/images/booking-hero.webp` or a suitable approved module-specific asset. Keep the hero about 180–220px high on desktop, with a neutral left area for text and cleaning imagery on the right. Maintain contrast; do not stretch photographs. For other modules, use compact headers rather than forcing the same photo everywhere. Do not add a hero to every detail/form page.

### Summary cards

- Use 2–4 meaningful metrics if the module benefits from them. Match Bookings card proportions, alignment, soft icon circles, and restrained shadow.
- Use green/purple decorative wave SVGs from `asset/decorations/` sparingly. They are decoration, not measured charts; mark them decorative and do not present them as actual trend data. Render percentages only if supported by real data.
- Avoid redundant metrics and cards that compete with the primary task.

### Tables and lists

- The list is the primary operational area. Prioritize scanning, alignment, and useful columns over decorative content.
- Use a white panel, pale green-gray header, thin horizontal separators, consistent row height, and subtle hover background.
- Primary cell text: medium/semibold navy; secondary line: muted. Use initials avatars when appropriate; use real photos only if available and useful. Align dates consistently and right-align numeric amounts where practical.
- Keep status pills compact and semantic. Keep row actions right-aligned with accessible labels. Booking IDs or row View actions should open the dedicated detail route.
- Show essential fields only. Do not put full descriptions, pricing breakdowns, history, or forms inside each list row. Use an existing detail route or implement one when requested and supported by existing data/routing.
- Preserve functional search, filters, sorting, pagination, refresh, selection, and permissions where supported. Do not add nonfunctional controls.

### Detail pages

Use a compact title with breadcrumb/back navigation, record identifier, status, and permitted primary actions. Group related fields into clear white panels with consistent headings, label/value hierarchy, and spacing. Use a main content column and optional summary/action column on wide screens; stack on smaller screens. Show history/activity, pricing, or related records only when relevant and supported by the application. Avoid duplicate information and large decorative heroes.

### Forms and dialogs

Use visible labels, consistent control heights, accessible validation, clear required/optional states, logical field groups, and primary/secondary actions. Use one column on mobile and at most two where fields fit. Use dialogs for short focused tasks; use full pages for complex workflows. Keep existing validation, permissions, and submission behavior.

### Reports and analytics

Use the same shell, typography, cards, filters, and table styling. Use restrained, readable charts with actual data, labeled axes/units, appropriate legends, and accessible summaries. Do not use decorative waves as analytical charts. Avoid adding charts without meaningful data.

## 6. Iconography and assets

- Reuse supplied SVGs or the project's existing consistent outline icon library; do not mix incompatible styles or add a new icon dependency unnecessarily.
- Table/filter icons: 16–18px; navigation/actions: 18–20px; metric icons: 22–30px. Use 1.5–2px strokes where consistent with the existing set.
- Icons support meaning, not decoration for every text label. Use accessible names for icon-only buttons. Do not use emoji as UI icons.
- Inline SVG or CSS masks can inherit theme colors. External SVG images may not inherit `currentColor`; use the appropriate rendering method.
- Reuse supplied hero/leaf images and metric wave assets. Optimize new approved images (WebP preferred), preserve aspect ratio, and use CSS/HTML for gradients, avatars, badges and layout.
- The asset pack comes from a flattened mockup: extracted photos/logo and recreated tokens/icons are approximations. Do not claim exact original layered assets or verified font identification.

## 7. Status system

Map styling to actual application states, not new database values. Default examples:

| Meaning | Visual treatment |
| --- | --- |
| Completed / active / paid | Soft green, dark green text |
| In progress | Soft green per approved Bookings design; distinguish with label/icon |
| Scheduled / pending / warning | Soft amber, dark amber text |
| Needs attention / failed / overdue | Soft red, dark red text |
| Cancelled / inactive | Neutral gray |

Use clear text even when a status has an icon. Do not change business status definitions or transitions for visual consistency.

## 8. Module application

Use these as layout defaults, not instructions to invent features or data:

| Page | Primary layout |
| --- | --- |
| Dashboard | Operational metrics, meaningful charts, recent activity |
| Bookings | Approved hero, metrics, filters, booking table, separate details |
| Customers | Searchable customer list, profile/detail page |
| Cleaners | Searchable cleaner list, assignment/availability details if supported |
| Services | Service list or compact cards if images are useful, edit/details form |
| Payments | Transaction list, amount/status filters, transaction details |
| Reports | Date filters, actual metrics/charts, supporting tables |
| Settings | Grouped forms and configuration sections |

## 9. Responsive and accessibility

- Desktop first, but support tablet/mobile. Use shared collapsible/drawer sidebar behavior. Preserve readable text and controls.
- Default metrics: 4 columns on wide screens, 2 at around 1000px, 1 when narrow content requires it. Filters wrap or collapse into an accessible filter panel.
- Tables may scroll horizontally within their own container; never cause whole-page horizontal overflow. Prioritize essential columns on narrow screens without losing access to other information.
- Keep hero text readable on mobile with a neutral overlay or hide purely decorative imagery if necessary. Avoid fixed viewport heights that clip content.
- Use semantic HTML, keyboard navigation, visible focus, meaningful labels, accessible dialogs, contrast, and appropriate alt text. Decorative images use empty alt/aria-hidden as appropriate.
- Handle loading, empty, error, disabled, hover, focus, and success states consistently. Use skeletons only where useful.

## 10. Engineering rules for every task

- Preserve existing functionality, API contracts, database, authentication, authorization, routes, and business rules. Do not hardcode mock data, counts, trend percentages, or status values.
- Follow the project's actual framework and conventions. Reuse components, types, utilities, existing dependencies, and theme tokens; no unnecessary packages.
- Shared patterns should become shared components/styles when reused; avoid duplicated markup and page-specific theme forks. Do not perform broad refactors unrelated to the task.
- Make targeted changes; do not rewrite working modules to match an aesthetic. If a design request conflicts with functionality, preserve functionality and report the conflict.
- Do not add new features, alter schemas, or expand scope just to fill a design. Do not silently remove existing actions or permissions.

## 11. Codex efficiency workflow

1. Inspect the requested route, directly relevant components, and existing shared theme/shell. Use the approved Bookings implementation as the reference if present.
2. Reuse assets and styles; inspect only the relevant reference files. Do not repeatedly scan the repository or re-read the full asset folder.
3. Implement the smallest coherent change that satisfies the task. Keep reasoning and commentary concise; do not sacrifice correctness to save tokens.
4. Run targeted type/lint/tests and relevant build checks as practical. Compare the rendered result with the approved reference at desktop and mobile sizes when browser tooling is available. Do not claim visual/test verification that was not performed.
5. Return a short summary: changes, validation, and unresolved issues. Mention deviations from the approved design or blockers.

## 12. Acceptance checklist

- [ ] Looks like the approved Cleenzy Bookings design family, not a new theme.
- [ ] Shared navigation, typography, palette, spacing, buttons and statuses remain consistent.
- [ ] Page hierarchy and information density fit the actual module; visual assets are restrained and relevant.
- [ ] List/detail separation and responsive behavior are appropriate.
- [ ] Real data, existing workflows, permissions, and all supported actions still work.
- [ ] Loading/empty/error states, keyboard access, contrast and overflow are handled.
- [ ] No fabricated statistics, unnecessary dependencies, or unrelated changes.
- [ ] Relevant checks run and any unverified behavior or deviations reported.
