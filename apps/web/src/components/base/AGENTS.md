# Base agents

Public UI API. Views import here only.

- Prefer `app-*` classes from `globals.css` `@layer components` over repeating Tailwind stacks.
- Composites: `BaseCardLink`, `BaseTextLink`, `BaseAuthStage`, `BasePanelRow`, `BaseField`, `BaseLocaleTextFields`, `BaseImage`, `BasePending`, `BaseSpinner`.
- Photos: `BaseImage` only. It fits wide, tall, large, and small sources (`object-contain`) and resolves media URLs. Do not render a raw `<img>` in views.
- Clickable + hover live in `app-*` / composites. Async: `BaseButton loading`.
