# Components

| Folder     | Who may import it                         |
| ---------- | ----------------------------------------- |
| `base/`    | Pages, views, shell — **only public UI API** |
| `default/` | App shell only                            |
| `ui/`      | **Only** `components/base`                |

Do not import `@/components/ui` from views or pages.

**Styles:** all shared look lives in `app/globals.css` as `app-*` (`@layer components` + `@theme`). Shell, sidebar, cards, forms, overlays, menus, dialogs, and tabs use those classes. Button variants stay in CVA (uses theme `shadow-soft` / `shadow-lift`). Do not paste long utility stacks in views — add or reuse an `app-*` class.

Lengths in **rem** only. Mobile-first. Shell: `h-svh`, scroll only in `main`.
