# Components

| Folder     | Who may import it                         |
| ---------- | ----------------------------------------- |
| `base/`    | Pages, views, shell — **only public UI API** |
| `default/` | App shell only                            |
| `ui/`      | **Only** `components/base`                |

Do not import `@/components/ui` from views or pages.

**Styles:** shared look lives in `app/globals.css` as `app-*` (`@layer components`). Base composites wrap those classes. Do not paste long utility strings in views — add or reuse an `app-*` class / Base component.

Lengths in **rem** only. Mobile-first. Shell: `h-svh`, scroll only in `main`.
