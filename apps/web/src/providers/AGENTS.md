# Providers agents

- `AuthProvider`: `isPublisher` = admin | content. Cookie-derived role for chrome.
- `LanguagesProvider`: enabled UI languages from the layout; persist through `languagesController.rememberEnabled` (`@/storage` session store).
- Feature folders + barrels: `auth/`, `app/`, `languages/`. Prefer `@/providers/auth`, `@/providers/app`, `@/providers/languages`.
