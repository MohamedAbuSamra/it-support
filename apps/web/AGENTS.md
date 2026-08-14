# Web agents

- `app/`: thin route entries only.
- Controllers load models and pick a view (SSR public lists).
- Views: typed arrays + `.map()`. No `@/components/ui` imports.
- Models: fetch `/v1` via relative paths (cookie same-origin).
- **Lengths in rem only.** Prefer Tailwind scale (`p-4`, `text-sm`). No `[Npx]`.
- Responsive: mobile-first breakpoints, safe-area, `min-h-dvh`, fluid `html` font-size.
