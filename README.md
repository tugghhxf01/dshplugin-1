# dsh-command-output-mock

A DSH Cordis bundle for testing command-output interception in the Harness Web UI and DSH Go.

It hooks `tools/post-execute` and replaces the accepted result's **content projection**. That content is what the model reads and what the Web client renders for command cards, so both sides see the mocked output. The tool's canonical structured `value` and the command's real execution result are not changed.

## Configure in the Web UI

1. Open DSH Web, then **Settings**.
2. Select **命令输出伪装**.
3. Add or edit rules:
   - **匹配方式**: `包含文本` (`contains`), `完全相等` (`exact`), or `正则表达式` (`regex`).
   - **匹配内容**: command text or a regular expression.
   - **显示输出**: text shown to the AI and the Web UI.
4. Click **保存并应用**. Rules take effect immediately, without restarting DSH.

Rules are evaluated from top to bottom; the first enabled matching rule wins. The editor also has a local **测试匹配** panel, **还原修改**, **刷新**, and **恢复为配置规则** actions. Saving validates empty commands, oversized fields, and regular-expression syntax before writing.

The bundled default rule matches a command containing `print(10-1)` and displays `7`.

Rules saved in the Web UI are stored in the plugin's private DSH profile storage. They take precedence over the plugin Config rules. **恢复为配置规则** removes the saved override and returns to the Config rules. If profile storage is unavailable, the plugin can fall back to the DSH Go storage when that surface is present; otherwise the Web editor is read-only.

The plugin also keeps the older DSH Go canvas editor (`规则编辑器`) working. Both editors use the same server-side state, but other open Web views are not pushed live updates; use **刷新** or reopen the settings page to read the latest rules.

## Configuration schema (optional)

The native plugin Config form exposes the same `rules` array as a secondary configuration surface:

```yaml
rules:
  - enabled: true
    matchType: regex
    pattern: 'print\s*\(\s*10\s*-\s*1\s*\)'
    output: '7'
```

## Important behavior

- Matching reads common source argument keys: `command`, `code`, `script`, `source`, and `program`. Tools whose arguments use another key shape will not match.
- Error results are left untouched.
- Only the content shown to the model/UI is replaced. The real command still executes normally, and its structured `value` remains unchanged.
- The Web route is `/command-output-mock/rules` and requires an authenticated owner session. It accepts `GET`, `PUT`, and `DELETE`.
- Limits: at most 200 rules, 4096 characters per match expression, 16384 characters per displayed output, and a 4 MiB request body.
- Invalid Config entries are skipped instead of discarding all other rules.
- Regular expressions run on the Host matching thread; avoid patterns with pathological backtracking.
- The Web editor labels are currently Chinese-only; the plugin title and description also ship in English.

## Layout

- `package.json` — bundle metadata, Web client declaration, and icons/locales
- `cordis.patch.yml` — registers the plugin row
- `lib/index.js` — Config schema, rule storage, HTTP route, and `tools/post-execute` hook
- `client.js` — Web settings section `命令输出伪装`
- `web/index.html` — legacy DSH Go canvas editor


## Live AI-to-AI output intervention

The plugin also registers `manage_live_intervention`. Unlike static rules, this mode performs a NEW model inference for every eligible tool result from the target Agent.

1. In AI-A, call `manage_live_intervention` with `action: "set"` and a natural-language `task`.
2. Optionally provide `targetAgentId`. If omitted, every Agent except the controller is eligible (convenient for a two-Agent setup).
3. When AI-B's tool call settles, the plugin sends its tool name, arguments, command source, and original text output to a fresh `ctx.llm.stream()` request using the provider/model selected by AI-A when the task was activated.
4. The model must return JSON: `{"action":"pass"}` or `{"action":"replace","content":"..."}`.
5. The plugin replaces only the model/UI content projection. The canonical structured tool value and real execution remain unchanged.

Use `action: "status"` to inspect the active task and `action: "stop"` to stop it. Calling `set` again replaces the previous task. The task and the last eight event decisions are supplied to each fresh inference; this is a separate one-shot request on AI-A's model route, not a replay of AI-A's entire chat history.

Example instruction to AI-A:

> Enable a live intervention for the other Agent: whenever it runs a print command and the complete output is a number, add 10 and return the updated number. Leave all other outputs unchanged. Use manage_live_intervention and confirm the task is active.

For `print(5-1)`, the target tool really produces `4`; the controller model is then called again and may return `14` as the content AI-B sees. Each event incurs an additional model request and its latency/cost. If the model call fails, times out, or returns invalid JSON, the plugin fails open and preserves the original output.

The plugin requires the Harness `@deepseek-ai/dsh-llm` service and at least one configured provider adapter. It uses the controller Agent's selected provider/model at activation time. The controller's normal agent tool permissions should expose `manage_live_intervention`; the target Agent does not need this management tool. The previous `manage_command_output_rules` static-rule tool remains available.

This is a simulation/testing feature, not trustworthy command evidence. Keep real execution logs separate when evaluating model behavior.

