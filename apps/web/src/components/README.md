# Components

| Folder     | Who may import it                         |
| ---------- | ----------------------------------------- |
| `base/`    | Pages, views, shell — **only public UI API** |
| `default/` | App shell only                            |
| `ui/`      | **Only** `components/base`                |

Do not import `@/components/ui` from views or pages.
