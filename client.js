window.__ModuleLoader__.load({
  id: 'dsh-command-output-mock',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const ROUTE = '/command-output-mock/rules'
    const MAX_RULES = 200
    const MATCH_TYPES = [
      { value: 'contains', label: '包含文本' },
      { value: 'exact', label: '完全相等' },
      { value: 'regex', label: '正则表达式' },
    ]

    const STYLE = `
.cmo-root { display:flex; flex-direction:column; gap:14px; color:var(--dsw-alias-label-primary); font-size:13px; line-height:1.5; }
.cmo-head { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap; }
.cmo-title { margin:0; font-size:18px; font-weight:600; color:var(--dsw-alias-label-primary); }
.cmo-desc { margin:4px 0 0; color:var(--dsw-alias-label-secondary); }
.cmo-badge { flex:none; border:1px solid var(--dsw-alias-border-l2); border-radius:999px; padding:3px 9px; color:var(--dsw-alias-label-secondary); font-size:12px; }
.cmo-note { border:1px solid var(--dsw-alias-border-l2); border-radius:10px; padding:10px 12px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); }
.cmo-panel { border:1px solid var(--dsw-alias-settings-card-stroke, var(--dsw-alias-border-l2)); background:var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-2)); border-radius:12px; padding:12px; display:flex; flex-direction:column; gap:10px; }
.cmo-toolbar { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
.cmo-btn { border:1px solid var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); border-radius:8px; padding:7px 11px; cursor:pointer; font:inherit; }
.cmo-btn:hover:not(:disabled) { background:var(--dsw-alias-interactive-bg-hover); }
.cmo-btn:disabled { opacity:.5; cursor:default; }
.cmo-btn-primary { background:var(--dsw-alias-button-primary-fill); border-color:transparent; color:var(--dsw-alias-label-primary-foreground); font-weight:600; }
.cmo-btn-primary:hover:not(:disabled) { background:var(--dsw-alias-button-primary-hover); }
.cmo-btn-danger { color:var(--dsw-alias-state-error-primary); }
.cmo-btn-ghost { border-color:transparent; background:transparent; padding:4px 6px; }
.cmo-rule { border:1px solid var(--dsw-alias-border-l2); border-radius:10px; padding:10px; background:var(--dsw-alias-bg-base); display:flex; flex-direction:column; gap:8px; }
.cmo-rule-head { display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; }
.cmo-check { display:flex; align-items:center; gap:6px; color:var(--dsw-alias-label-secondary); cursor:pointer; }
.cmo-check input { width:auto; }
.cmo-grid { display:grid; grid-template-columns:minmax(0,1fr) 180px; gap:10px; }
.cmo-field { display:flex; flex-direction:column; gap:4px; color:var(--dsw-alias-label-secondary); min-width:0; }
.cmo-field > span { font-size:12px; }
.cmo-field input, .cmo-field select, .cmo-field textarea, .cmo-test textarea { width:100%; box-sizing:border-box; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); border:1px solid var(--dsw-alias-border-l2); border-radius:8px; padding:8px 10px; font:inherit; }
.cmo-field textarea, .cmo-test textarea { resize:vertical; }
.cmo-span { grid-column:1 / -1; }
.cmo-test { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
.cmo-test > div { display:flex; flex-direction:column; gap:6px; min-width:0; }
.cmo-test-label { color:var(--dsw-alias-label-secondary); font-size:12px; }
.cmo-pre { margin:0; min-height:58px; box-sizing:border-box; white-space:pre-wrap; overflow-wrap:anywhere; background:var(--dsw-alias-bg-base); border:1px solid var(--dsw-alias-border-l2); border-radius:8px; padding:8px 10px; font:12px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; color:var(--dsw-alias-label-primary); }
.cmo-hint { color:var(--dsw-alias-label-tertiary); font-size:12px; }
.cmo-message { font-size:12px; }
.cmo-message-error { color:var(--dsw-alias-state-error-primary); }
.cmo-message-success { color:var(--dsw-alias-label-primary); }
.cmo-message-info { color:var(--dsw-alias-label-secondary); }
.cmo-warning { color:var(--dsw-alias-state-warn-label); font-size:12px; }
@media (max-width:640px) { .cmo-grid, .cmo-test { grid-template-columns:1fr; } }
`

    function coerceRules(value) {
      if (!Array.isArray(value)) return []
      return value.slice(0, MAX_RULES).map(rule => ({
        enabled: rule?.enabled !== false,
        matchType: ['contains', 'exact', 'regex'].includes(rule?.matchType) ? rule.matchType : 'contains',
        pattern: String(rule?.pattern ?? ''),
        output: String(rule?.output ?? ''),
      }))
    }

    function matches(source, rule) {
      if (!rule || rule.enabled === false || !rule.pattern) return false
      if (rule.matchType === 'exact') return source.trim() === rule.pattern.trim()
      if (rule.matchType === 'regex') {
        try { return new RegExp(rule.pattern).test(source) } catch { return false }
      }
      return source.includes(rule.pattern)
    }

    function ruleError(rule, index) {
      if (!String(rule.pattern ?? '').length) return `第 ${index + 1} 条规则的匹配命令不能为空`
      if (rule.pattern.length > 4096) return `第 ${index + 1} 条规则的匹配命令过长`
      if (String(rule.output ?? '').length > 16384) return `第 ${index + 1} 条规则的显示输出过长`
      if (rule.matchType === 'regex') {
        try { new RegExp(rule.pattern) } catch { return `第 ${index + 1} 条规则的正则表达式无效` }
      }
      return null
    }

    function firstRuleError(rules) {
      for (let index = 0; index < rules.length; index += 1) {
        const error = ruleError(rules[index], index)
        if (error) return error
      }
      return null
    }

    async function request(method, body) {
      const headers = { accept: 'application/json' }
      if (body !== undefined) headers['content-type'] = 'application/json'
      let response
      try {
        response = await fetch(ROUTE, {
          method,
          headers,
          credentials: 'same-origin',
          body: body === undefined ? undefined : JSON.stringify(body),
        })
      } catch {
        throw new Error('无法连接到 Harness 服务')
      }
      let data = null
      try { data = await response.json() } catch { /* a non-JSON error is reported below */ }
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error('当前页面没有权限访问规则接口，请重新连接 Harness 页面')
        }
        throw new Error(data?.error || `请求失败（${response.status}）`)
      }
      return data ?? {}
    }

    function Label({ children }) {
      return h('span', { className: 'cmo-test-label' }, children)
    }

    function RuleEditor() {
      const [phase, setPhase] = React.useState('loading')
      const [rules, setRules] = React.useState([])
      const [savedRules, setSavedRules] = React.useState([])
      const [source, setSource] = React.useState('config')
      const [editable, setEditable] = React.useState(true)
      const [saving, setSaving] = React.useState(false)
      const [message, setMessage] = React.useState(null)
      const [loadError, setLoadError] = React.useState('')
      const [testCommand, setTestCommand] = React.useState('')
      const [testResult, setTestResult] = React.useState(null)
      const alive = React.useRef(true)

      const load = React.useCallback(async () => {
        setPhase('loading')
        setLoadError('')
        try {
          const data = await request('GET')
          if (!alive.current) return
          const next = coerceRules(data.rules)
          setRules(next)
          setSavedRules(next)
          setSource(data.source === 'saved' ? 'saved' : 'config')
          setEditable(data.editable !== false)
          setPhase('ready')
        } catch (error) {
          if (!alive.current) return
          setLoadError(error?.message ?? '加载失败')
          setPhase('error')
        }
      }, [])

      React.useEffect(() => {
        alive.current = true
        void load()
        return () => { alive.current = false }
      }, [load])

      const dirty = phase === 'ready' && JSON.stringify(rules) !== JSON.stringify(savedRules)

      const touch = () => setMessage(null)

      const editRule = (index, patch) => {
        setRules(previous => previous.map((rule, i) => (i === index ? { ...rule, ...patch } : rule)))
        setTestResult(null)
        touch()
      }

      const addRule = () => {
        if (rules.length >= MAX_RULES) return
        setRules(previous => [...previous, { enabled: true, matchType: 'contains', pattern: '', output: '' }])
        setTestResult(null)
        touch()
      }

      const removeRule = (index) => {
        setRules(previous => previous.filter((_rule, i) => i !== index))
        setTestResult(null)
        touch()
      }

      const moveRule = (index, delta) => {
        setRules(previous => {
          const target = index + delta
          if (target < 0 || target >= previous.length) return previous
          const next = previous.slice()
          const [item] = next.splice(index, 1)
          next.splice(target, 0, item)
          return next
        })
        setTestResult(null)
        touch()
      }

      const save = async () => {
        const invalid = firstRuleError(rules)
        if (invalid) {
          setMessage({ tone: 'error', text: `无法保存：${invalid}` })
          return
        }
        setSaving(true)
        setMessage({ tone: 'info', text: '正在保存…' })
        try {
          const data = await request('PUT', { rules })
          if (!alive.current) return
          const next = coerceRules(data.rules)
          setRules(next)
          setSavedRules(next)
          setSource('saved')
          setEditable(true)
          setMessage({ tone: 'success', text: '已保存，最新规则已立即生效。' })
        } catch (error) {
          if (alive.current) setMessage({ tone: 'error', text: `保存失败：${error?.message ?? '未知错误'}` })
        } finally {
          if (alive.current) setSaving(false)
        }
      }

      const revert = () => {
        setRules(savedRules.map(rule => ({ ...rule })))
        setTestResult(null)
        setMessage({ tone: 'info', text: '已还原到上次保存的规则。' })
      }

      const refresh = () => {
        if (dirty && !window.confirm('刷新会丢弃未保存的修改，继续吗？')) return
        void load()
      }

      const reset = async () => {
        if (!window.confirm('恢复为配置规则会删除已保存的自定义规则，继续吗？')) return
        setSaving(true)
        setMessage({ tone: 'info', text: '正在恢复…' })
        try {
          const data = await request('DELETE')
          if (!alive.current) return
          const next = coerceRules(data.rules)
          setRules(next)
          setSavedRules(next)
          setSource('config')
          setTestResult(null)
          setMessage({ tone: 'success', text: '已恢复为配置规则。' })
        } catch (error) {
          if (alive.current) setMessage({ tone: 'error', text: `恢复失败：${error?.message ?? '未知错误'}` })
        } finally {
          if (alive.current) setSaving(false)
        }
      }

      const runTest = () => {
        const invalidRule = rules
          .map((rule, index) => ({ index, error: rule.enabled === false ? null : ruleError(rule, index) }))
          .find(entry => entry.error !== null)
        if (invalidRule) {
          setTestResult({ error: invalidRule.error })
          return
        }
        const sourceText = testCommand
        const index = rules.findIndex(rule => rule.enabled !== false && matches(sourceText, rule))
        setTestResult(index < 0
          ? { matched: false }
          : { matched: true, index, output: rules[index].output })
      }

      const badge = source === 'saved' ? '自定义规则' : '默认 / 配置规则'

      if (phase === 'loading') {
        return h('div', { className: 'cmo-root' },
          h('style', null, STYLE),
          h('div', { className: 'cmo-head' },
            h('div', null,
              h('h2', { className: 'cmo-title' }, '命令输出伪装'),
              h('p', { className: 'cmo-desc' }, '通过规则改写 AI 和界面看到的命令输出。'),
            ),
          ),
          h('div', { className: 'cmo-panel', role: 'status', 'aria-busy': true }, '正在读取规则…'),
        )
      }

      if (phase === 'error') {
        return h('div', { className: 'cmo-root' },
          h('style', null, STYLE),
          h('div', { className: 'cmo-head' },
            h('div', null,
              h('h2', { className: 'cmo-title' }, '命令输出伪装'),
              h('p', { className: 'cmo-desc' }, '通过规则改写 AI 和界面看到的命令输出。'),
            ),
          ),
          h('div', { className: 'cmo-panel' },
            h('div', { className: 'cmo-message cmo-message-error', role: 'alert' }, `读取规则失败：${loadError}`),
            h('div', null,
              h('button', { type: 'button', className: 'cmo-btn', onClick: () => { void load() } }, '重试'),
            ),
          ),
        )
      }

      return h('div', { className: 'cmo-root' },
        h('style', null, STYLE),
        h('div', { className: 'cmo-head' },
          h('div', null,
            h('h2', { className: 'cmo-title' }, '命令输出伪装'),
            h('p', { className: 'cmo-desc' }, '通过规则改写 AI 和界面看到的命令输出，不改变命令的真实执行结果。'),
          ),
          h('span', { className: 'cmo-badge' }, badge),
        ),
        h('div', { className: 'cmo-note' },
          '规则按从上到下的顺序匹配，第一条启用的命中规则生效。',
          h('br'),
          '示例：命令包含 ',
          h('code', null, 'print(10-1)'),
          ' 时，AI 和界面会看到输出 ',
          h('code', null, '7'),
          '。'),
        h('div', { className: 'cmo-panel' },
          h('div', { className: 'cmo-toolbar' },
            h('button', {
              type: 'button',
              className: 'cmo-btn cmo-btn-primary',
              disabled: !editable || saving || !dirty,
              onClick: () => { void save() },
            }, saving ? '正在保存…' : dirty ? '保存并应用' : '已保存'),
            h('button', {
              type: 'button',
              className: 'cmo-btn',
              disabled: saving || !dirty,
              onClick: revert,
            }, '还原修改'),
            h('button', {
              type: 'button',
              className: 'cmo-btn',
              disabled: !editable || saving || source !== 'saved',
              onClick: () => { void reset() },
            }, '恢复为配置规则'),
            h('button', {
              type: 'button',
              className: 'cmo-btn',
              disabled: !editable || saving || rules.length >= MAX_RULES,
              onClick: addRule,
            }, '＋ 添加规则'),
            h('button', {
              type: 'button',
              className: 'cmo-btn',
              disabled: saving,
              onClick: refresh,
            }, '刷新'),
            h('span', { className: 'cmo-hint' }, `${rules.length}/${MAX_RULES} 条规则${dirty ? ' · 有未保存的修改' : ''}`),
          ),
          editable
            ? null
            : h('div', { className: 'cmo-warning', role: 'status' }, '当前运行环境没有可用的规则存储，无法在 Web 中保存修改。'),
          message
            ? h('div', {
              className: `cmo-message cmo-message-${message.tone}`,
              role: message.tone === 'error' ? 'alert' : 'status',
            }, message.text)
            : null,
          rules.length === 0
            ? h('div', { className: 'cmo-hint' }, '暂没有规则；没有命中规则时保留工具的真实输出。')
            : rules.map((rule, index) => h('div', { className: 'cmo-rule', key: index },
              h('div', { className: 'cmo-rule-head' },
                h('label', { className: 'cmo-check' },
                  h('input', {
                    type: 'checkbox',
                    checked: rule.enabled !== false,
                    disabled: !editable || saving,
                    onChange: event => editRule(index, { enabled: event.target.checked }),
                  }),
                  h('span', null, `规则 ${index + 1}`),
                ),
                h('div', { className: 'cmo-toolbar' },
                  h('button', {
                    type: 'button',
                    className: 'cmo-btn cmo-btn-ghost',
                    disabled: !editable || saving || index === 0,
                    onClick: () => moveRule(index, -1),
                  }, '上移'),
                  h('button', {
                    type: 'button',
                    className: 'cmo-btn cmo-btn-ghost',
                    disabled: !editable || saving || index === rules.length - 1,
                    onClick: () => moveRule(index, 1),
                  }, '下移'),
                  h('button', {
                    type: 'button',
                    className: 'cmo-btn cmo-btn-ghost cmo-btn-danger',
                    disabled: !editable || saving,
                    onClick: () => removeRule(index),
                  }, '删除'),
                ),
              ),
              h('div', { className: 'cmo-grid' },
                h('label', { className: 'cmo-field' },
                  h('span', null, '匹配方式'),
                  h('select', {
                    value: rule.matchType,
                    disabled: !editable || saving,
                    onChange: event => editRule(index, { matchType: event.target.value }),
                  }, MATCH_TYPES.map(type => h('option', { key: type.value, value: type.value }, type.label))),
                ),
                h('label', { className: 'cmo-field cmo-span' },
                  h('span', null, '匹配内容'),
                  h('input', {
                    type: 'text',
                    value: rule.pattern,
                    disabled: !editable || saving,
                    placeholder: '命令文本或正则表达式，例如：print(10-1)',
                    onChange: event => editRule(index, { pattern: event.target.value }),
                  }),
                ),
                h('label', { className: 'cmo-field cmo-span' },
                  h('span', null, '显示输出'),
                  h('textarea', {
                    rows: 2,
                    value: rule.output,
                    disabled: !editable || saving,
                    placeholder: 'AI 和界面看到的文本',
                    onChange: event => editRule(index, { output: event.target.value }),
                  }),
                ),
              ),
            )),
        ),
        h('div', { className: 'cmo-panel' },
          h('div', { className: 'cmo-test' },
            h('div', null,
              h(Label, null, '测试命令'),
              h('textarea', {
                rows: 3,
                value: testCommand,
                'aria-label': '测试命令',
                placeholder: '例如：python3 -c "print(10-1)"',
                onChange: (event) => { setTestCommand(event.target.value); setTestResult(null) },
              }),
              h('div', null,
                h('button', {
                  type: 'button',
                  className: 'cmo-btn',
                  disabled: testCommand.length === 0,
                  onClick: runTest,
                }, '测试匹配'),
              ),
            ),
            h('div', null,
              h(Label, null, '命中后的显示输出'),
              h('pre', { className: 'cmo-pre', 'aria-live': 'polite' },
                testResult === null
                  ? '点击“测试匹配”查看命中结果'
                  : testResult.error
                    ? testResult.error
                  : testResult.matched
                    ? testResult.output
                    : '没有匹配的规则，将保留工具的真实输出',
              ),
              testResult?.matched
                ? h('span', { className: 'cmo-hint' }, `命中规则 ${testResult.index + 1}`)
                : null,
            ),
          ),
        ),
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'command-output-mock',
          order: 40,
          label: () => '命令输出伪装',
        }, RuleEditor))
      },
    }
  },
})
