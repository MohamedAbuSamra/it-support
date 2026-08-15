# Default (shell) agents

`AppShell`, `AppNavbar`, `AppSidebar`, `ThemeToggle`. Staff chrome in the sidebar. rem + safe-area + drawer on small screens.

- Shell is `h-svh` / `overflow-hidden`; only `main` scrolls. Do not put `min-h-dvh` or safe-area padding on a fixed-height navbar (that overflows and creates phantom page scroll).
- Safe-area lives on the content column once; drawer sidebar keeps its own inset when open.
