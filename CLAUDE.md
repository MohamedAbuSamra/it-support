# Claude Code — IT Support

Follow the **canonical** agent instructions in [`AGENTS.md`](AGENTS.md). That file is the single source of truth for Cursor, Codex, and Claude.

Before coding:

1. Read [`AGENTS.md`](AGENTS.md).
2. Read the nearest folder `AGENTS.md` for the path you edit.
3. Apply [`.cursor/skills/it-support-engineering/SKILL.md`](.cursor/skills/it-support-engineering/SKILL.md).
4. For UI: rem only; RTL always `start`/`end` — see [`.cursor/rules/web-rtl.mdc`](.cursor/rules/web-rtl.mdc) and [`.cursor/rules/web-ui.mdc`](.cursor/rules/web-ui.mdc).

Do not invent a parallel Claude-only rulebook. Change conventions in `AGENTS.md` + `.cursor/rules/` so every agent stays aligned.
