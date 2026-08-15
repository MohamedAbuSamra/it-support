# Views agents

- No copied JSX — typed arrays + `.map()`. `BaseField` for label+control. Localized copy: `BaseLocaleTextFields`, not copied per-language inputs. Photos: `BaseImage` only.
- rem only. Mobile-first. Do not import `@/components/ui` or `default/`.
- Live inside `AppShell`: do not force page height with `min-h-dvh` / `70dvh`. Use `flex-1` to center (login) or natural flow; let `main` scroll when content is long.
- Clickable rows/cards: `cursor-pointer` (via `BaseLink`) + hover lift/border — match home/search list patterns.
- Feature folders + barrel `index.ts`: `apps/`, `auth/`, `collection/`, `getting-started/`, `guides/`, `home/`, `publisher/`, `search/`, `settings/`, `release-notes/`.
- `getting-started/` barrel exports the client form, canvas, and edit button only. Server detail/block readers are imported by path from the collection controller so `next-intl/server` is not pulled into client bundles.
- `guides/` barrel exports the client form and edit button only. Server detail is imported by path from the collection controller.
- `release-notes/` barrel exports the client form and edit button only. Server detail/upcoming are imported by path from the collection controller.
- Cross-feature imports use `@/views/<feature>`. Sibling files in the same folder use relative `./` imports.
