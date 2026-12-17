# DSH commit command

Adds `/commit` to the Web composer as a shortcut for asking `/btw` for a brief git commit message based on the current conversation.

- Type `/commit` and press Enter.
- Use `/commit` alone: arguments are not supported (a line like `/commit fix auth` is not handled by this command).
- The question is delegated to the installed `@michengai/dsh-btw` plugin, so the answer appears in a BTW side-ask bubble and no tools run.
- Requires `@michengai/dsh-btw` to be enabled.
- The side question only sees the conversation context; it cannot inspect uncommitted changes that were never discussed.
- The command is hidden in subagent sessions and failure messages appear as composer notices.
