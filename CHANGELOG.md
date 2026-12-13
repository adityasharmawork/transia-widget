# Changelog

## 0.2.1

### Fixed
- The switcher's screen-reader labels speak the active language: "Cambiar idioma
  (actual: Español)" instead of "Switch language (current: Spanish)" for every
  user. Built in for ~30 languages (English fallback, also on engines without
  `Intl.Locale`); the current language is named in its own language, as in the
  list (in English when the labels fall back to English). The trigger and the
  list carry `lang`, so screen readers use the matching voice.

### Added
- `labels` prop to override them, and an exported `widgetLabels()` helper.

## 0.2.0

The first release since 0.1.0. **Upgrade note:** CommonJS consumers now get a real
CommonJS build (`dist/index.cjs`) through the `exports` map; ESM imports are
unchanged.

### Fixed
- **Locales were silently hidden.** 0.1.0 dropped any tag outside `xx` / `xx-YY`
  (`zh-Hans`, `es-419`, `sr-Latn`, `fil`…) from the switcher. Every well-formed
  BCP-47 tag is now accepted, and a regional `currentLocale` (`en-US`) resolves to
  the matching list entry (`en`).
- Keyboard and screen-reader support: a real WAI-ARIA listbox (arrow keys,
  Home/End, Escape, focus return), labelled trigger.
- Analytics: events flush on page hide (`sendBeacon`), are deduplicated under React
  StrictMode, and never send query strings.
- Native language names (endonyms) in the list; no dark-theme flash on load.
- Ships `"use client"` for the Next.js App Router; correct `types` ordering.

### Added
- Right-to-left layout for RTL locales (Arabic, Hebrew, Persian, Urdu…) and an
  exported `localeDirection()` helper.
