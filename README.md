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
