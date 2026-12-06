/* Mount the shared Yunjian player as a standalone web app. */
(function () {
  'use strict'

  const definition = window.__YunjianDefinition
  if (definition == null || typeof definition.factory !== 'function') {
    showFailure('播放器脚本没有加载。')
    return
  }

  let React
  try {
    React = window.React
    if (React == null || window.ReactDOM == null) throw new Error('React runtime missing')
  } catch (error) {
    showFailure('React 运行时没有加载。')
    return
  }

  const plugin = definition.factory((name) => {
    if (name === 'react') return React
    throw new Error('Unexpected module: ' + name)
  })
  const registrations = new Map()
  const cleanups = []
  const ctx = {
    effect(callback) {
      const cleanup = callback()
      if (typeof cleanup === 'function') cleanups.push(cleanup)
      return cleanup
    },
    locale: {
      register() { return () => {} },
      getLocale() {
        return { id: /^en\b/i.test(navigator.language || '') ? 'en' : 'zh', locale: /^en\b/i.test(navigator.language || '') ? 'en' : 'zh' }
      },
      subscribe() { return () => {} },
    },
    slots: {
      inject(key, callback) {
        registrations.set(key, callback())
      },
      register(options, component) {
        return { options, component }
      },
    },
  }

  try {
    plugin.apply(ctx)
  } catch (error) {
    showFailure('播放器初始化失败：' + (error && error.message ? error.message : String(error)))
    return
  }

  const main = registrations.get('main')
  if (main == null || typeof main.component !== 'function' || typeof main.options.inject !== 'function') {
    showFailure('播放器主界面没有注册。')
    return
  }

  const locale = ctx.locale.getLocale().id
  const table = plugin.__test && plugin.__test[locale] ? plugin.__test[locale] : (plugin.__test ? plugin.__test.zh : {})
  function t(key, vars) {
    let text = table[key] != null ? table[key] : key
    if (vars != null) text = text.replace(/\{(\w+)\}/g, (match, name) => (vars[name] == null ? match : String(vars[name])))
    return text
  }

  const injected = main.options.inject()
  const app = React.createElement(main.component, { ...injected, t })
  const root = window.ReactDOM.createRoot(document.getElementById('app'))
  root.render(app)
  document.documentElement.setAttribute('data-yunjian-standalone', '')

  window.addEventListener('pagehide', () => {
    for (const cleanup of cleanups.splice(0)) {
      try { cleanup() } catch (_) { /* best effort on teardown */ }
    }
  })

  function showFailure(message) {
    const app = document.getElementById('app')
    if (app == null) return
    app.textContent = ''
    const box = document.createElement('div')
    box.style.cssText = 'display:flex;height:100%;align-items:center;justify-content:center;padding:32px;box-sizing:border-box;background:#1b1717;color:#f5efe3;font:14px/1.8 "Microsoft YaHei",sans-serif;text-align:center;'
    box.textContent = message
    app.appendChild(box)
  }
})()
