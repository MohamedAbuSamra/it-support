# Base agents

Public UI API. Views import here only.

- Prefer `app-*` classes from `globals.css` `@layer components` over repeating Tailwind stacks.
- Composites: `BaseCardLink`, `BaseTextLink`, `BaseAuthStage`, `BasePanelRow`, `BaseField`, `BaseLocaleTextFields`, `BasePending`, `BaseSpinner`.
- Clickable + hover live in `app-*` / composites. Async: `BaseButton loading`.
