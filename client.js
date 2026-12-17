window.__ModuleLoader__.load({
  id: 'dsh-commit-command',
  factory(require) {
    const React = require('react');
    const NS = 'dsh-commit-command';
    const DICTIONARIES = {
      en: {
        'command.label': 'Git commit message',
        'command.description': 'Draft a brief git commit message from this conversation (use /commit alone; no arguments)',
        'command.prompt': 'Write a brief git commit message for the changes discussed in this conversation. Return only the commit message.',
        'command.failed': 'Could not ask BTW for a commit message.',
      },
      zh: {
        'command.label': 'Git 提交信息',
        'command.description': '基于当前对话起草一条简短的 Git 提交信息（单独使用 /commit，不带参数）',
        'command.prompt': '根据本次对话中讨论的更改，写一条简短的 Git 提交信息。只返回提交信息。',
        'command.failed': '无法通过 BTW 获取提交信息。',
      },
    };

    function CommitIcon({ size = 16, className }) {
      return React.createElement(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          className,
          'aria-hidden': true,
        },
        React.createElement('path', {
          d: 'M3.5 12H8',
          stroke: 'currentColor',
          strokeWidth: 2,
          strokeLinecap: 'round',
        }),
        React.createElement('path', {
          d: 'M16 12h4.5',
          stroke: 'currentColor',
          strokeWidth: 2,
          strokeLinecap: 'round',
        }),
        React.createElement('circle', {
          cx: 12,
          cy: 12,
          r: 3.5,
          stroke: 'currentColor',
          strokeWidth: 2,
        }),
        React.createElement('circle', { cx: 12, cy: 12, r: 1.3, fill: 'currentColor' }),
      );
    }

    return {
      inject: ['locale', 'sessions'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, DICTIONARIES));
        const translate = ctx.locale.bind(NS);
        const sessions = ctx.get('sessions');

        const isSubagent = (session) => {
          const id = session === null || session === undefined ? undefined : session.sessionId;
          if (id === undefined) return false;
          try {
            if (sessions?.subagentAddress?.(id) !== undefined) return true;
            return sessions?.list?.getSnapshot?.().byId?.[id]?.origin === 'subagent';
          } catch {
            return false;
          }
        };

        const notifyError = (sessionId, text) => {
          try {
            const actx = sessions?.scope?.(sessionId);
            if (actx === undefined) return;
            const conversation = actx.get?.('conversation');
            conversation?.input?.for?.(actx)?.notify?.('error', text);
          } catch {
            // Error feedback is best-effort; the command itself stays usable.
          }
        };

        ctx.inject(['commandUi'], (scope) => {
          scope.effect(() => scope.commandUi.register({
            name: 'commit',
            label: () => translate('command.label'),
            description: () => translate('command.description'),
            icon: CommitIcon,
            available: (session) => !isSubagent(session),
            ui: {
              kind: 'action',
              run: (session) => {
                const commandUi = scope.get('commandUi');
                const prompt = translate('command.prompt');
                // Delegating through the live execute keeps BTW's client
                // interception: the answer renders in a BTW side-ask bubble.
                Promise.resolve()
                  .then(() => commandUi.execute(session, `/btw ${prompt}`))
                  .then((outcome) => {
                    if (outcome && outcome.kind === 'error') {
                      notifyError(session.sessionId, outcome.text ?? translate('command.failed'));
                    }
                  })
                  .catch((error) => {
                    notifyError(
                      session.sessionId,
                      error instanceof Error ? error.message : String(error),
                    );
                  });
              },
            },
          }), 'dsh-commit-command: /commit');
        });
      },
    };
  },
});
