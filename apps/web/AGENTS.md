# Web agents

- `app/`: thin route entries only.
- Controllers load models and pick a view (SSR public lists).
- Views: typed arrays + `.map()`. No `@/components/ui` imports.
- Models: fetch `/v1` via relative paths (cookie same-origin).
- **Lengths in rem only.** Prefer Tailwind scale (`p-4`, `text-sm`). No `[Npx]`.
- **RTL:** logical `start`/`end` only (`ps`/`pe`, `ms`/`me`, `text-start`). Never `left`/`right`/`pl`/`pr` for layout. See `.cursor/rules/web-rtl.mdc`.
- **App styles:** `globals.css` `@layer components` → `app-*` classes. Views use Base wrappers (`BaseCardLink`, …), not duplicated utility stacks.
- **Shell:** `h-svh` + `overflow-hidden`; scroll only in `main`. Safe-area once on the content column. New views use `flex-1` / normal padding — not `min-h-dvh` or large `*dvh` blocks inside the shell.
- Responsive: mobile-first, `cursor-pointer` + hover on clickable chrome, `BaseButton loading` / `BasePending` for async.
