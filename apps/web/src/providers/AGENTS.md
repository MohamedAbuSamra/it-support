# Providers agents

- `AuthProvider`: `isPublisher` = admin | content. Cookie-derived role for chrome.
- `LanguagesProvider`: enabled UI languages from the layout; persist through `languagesController.rememberEnabled` (`@/storage` session store).
- `ThemeProvider`: light/dark appearance. Follows `prefers-color-scheme` until the navbar toggle writes `localStore`; then that choice wins.
- Feature folders + barrels: `auth/`, `app/`, `languages/`, `theme/`. Prefer `@/providers/auth`, `@/providers/app`, `@/providers/languages`, `@/providers/theme`.
