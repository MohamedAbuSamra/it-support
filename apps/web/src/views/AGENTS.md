# Views agents

- No copied JSX — typed arrays + `.map()`. `BaseField` for label+control. Localized copy: `BaseLocaleTextFields`, not copied per-language inputs.
- rem only. Mobile-first. Do not import `@/components/ui` or `default/`.
- Live inside `AppShell`: do not force page height with `min-h-dvh` / `70dvh`. Use `flex-1` to center (login) or natural flow; let `main` scroll when content is long.
- Clickable rows/cards: `cursor-pointer` (via `BaseLink`) + hover lift/border — match home/search list patterns.
- Feature folders + barrel `index.ts`: `admin/`, `apps/`, `auth/`, `collection/`, `home/`, `publisher/`, `search/`.
- Cross-feature imports use `@/views/<feature>`. Sibling files in the same folder use relative `./` imports.
