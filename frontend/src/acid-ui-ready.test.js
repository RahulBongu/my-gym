import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

// Every path is a URL relative to this file, so it resolves with the host's own separators
// (the Windows checkout is why the older source-reading tests fail here).
const read = p => readFileSync(new URL(p, import.meta.url), 'utf8')
const block = (text, re) => { const m = text.match(re); return m ? m[1] : '' }

describe('acid UI readiness: surfaces that do not reach the shared tokens', () => {
  it('the boot splash wears bone paper and acid, not the old cool grey and indigo', () => {
    const html = read('../index.html')
    const boot = block(html, /<style>([\s\S]*?)<\/style>/)
    expect(boot).toContain('background:#f5f3ee')
    expect(html).toContain('<g class="db" fill="#d4ff00">')
    expect(boot).toContain('background:#d4ff00')
    expect(boot).not.toContain('#f3f5f9')
    expect(boot).not.toContain('#4f46e5')
  })

  it('Home hero is a bone card in the light theme, with acid only on the Start tag', () => {
    const css = read('index.css')
    const hero = block(css, /:root\[data-theme="light"\] \.home-hero\{([^}]*)\}/)
    expect(hero).toContain('background:var(--surface)')
    expect(hero).toContain('border:1px solid var(--border-card)')
    expect(hero).not.toContain('linear-gradient')
    expect(hero).not.toContain('#0F172A')
    const tag = block(css, /:root\[data-theme="light"\] \.home-hero \.tag\.acc\{([^}]*)\}/)
    expect(tag).toContain('background:var(--acc)')
    expect(tag).toContain('color:var(--on-acc)')
  })

  it('accent-coloured text on soft tints uses the AA ink, never the fill', () => {
    expect(read('admin.css')).toContain('.adm-tip a{color:var(--acc-ink)}')
    const coach = read('coach.css')
    for (const sel of ['.connect-i', '.coach-act-i', '.as-n']) {
      expect(coach).toMatch(new RegExp(`${sel}\\{[^}]*background:var\\(--acc-soft\\);color:var\\(--acc-ink\\)`))
    }
    const wrapped = block(read('components/Wrapped.css'), /:root\[data-theme="light"\] \.wr-kicker[\s\S]*?\{([^}]*)\}/)
    expect(wrapped).toContain('color:var(--acc-ink)')
  })

  it('the custom colour picker starts on acid, not the old indigo brand', () => {
    const settings = read('views/Settings.jsx')
    expect(settings).toContain('own || ACID.base')
    expect(settings).not.toContain('#4f46e5')
  })

  it('native fallbacks wear acid until the phone sends the profile accent', () => {
    for (const f of [
      '../android/app/src/main/java/ch/duartesantos/opengym/OpenGymWidgetProvider.java',
      '../android/app/src/main/java/ch/duartesantos/opengym/WorkoutNotification.java',
      '../android/app/src/main/java/ch/duartesantos/opengym/RestTimerService.java',
      '../android/app/src/main/java/ch/duartesantos/opengym/RestAlertPlugin.java',
      '../android/app/src/main/java/ch/duartesantos/opengym/RestAlert.java',
    ]) {
      const src = read(f)
      expect(src, f).toContain('D4FF00')
      expect(src, f).not.toContain('A3E635')
    }
    const wear = read('../android/wear/src/main/res/values/colors.xml')
    expect(wear).toContain('<color name="accent">#FFD4FF00</color>')
    expect(wear).toContain('<color name="brand">#FFD4FF00</color>')
    const ios = read('../ios/App/App/WidgetViews.swift')
    expect(ios).toContain('static let openGymGreen = Color(red: 0xd4 / 255, green: 1, blue: 0)')
    expect(ios).not.toContain('openGymGreen = Color(red: 0xa3 / 255')
  })

  it('printed pages use acid ink that reads on white paper', () => {
    expect(read('lib/print-doc.js')).toContain('--lime: #d4ff00; --lime-ink: #5c7000; --lime-soft: #f1ffd2;')
    expect(read('lib/report-print.js')).toContain('svg .dot.hot { fill: #5c7000;')
  })
})
