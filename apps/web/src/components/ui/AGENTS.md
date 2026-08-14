# UI primitives agents

Radix/shadcn primitives. Imported only by `components/base`.

- rem only — never `[Npx]`.
- **RTL:** `start`/`end` only — never `left`/`right`/`pl`/`pr`/`text-left` (see `.cursor/rules/web-rtl.mdc`).
- Clickable: `cursor-pointer`. Hover + transition on buttons, selects, tabs, menu items.
- `Button` supports `loading` (spinner + disabled).
