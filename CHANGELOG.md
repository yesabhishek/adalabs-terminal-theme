# Changelog

## 2.1.0

- **Eight new minimalist themes**, built around one ink color with syntax told apart by lightness instead of hue:
  - Dark: **Mono** (pure black and white, bold keywords), **Phosphor** (green-screen on OLED black), **Amber** (amber monitor on warm black), **Frost** (ice blue on blue-black).
  - Light: **Porcelain** (black on off-white, bold keywords), **Fern** (deep green ink), **Indigo** (fountain-pen blue), **Vermilion** (black ink with one red accent).
- Tuned for every panel type: minimal dark themes never put pure white text on pure black (it blooms on OLED and glares on LCD), and light themes sit just off pure white.
- Terminal ANSI colors stay real hues in the minimal themes, so diffs, test results and errors still read at a glance. SCM graph lanes use them too.
- Light themes: ANSI white and bright white are now readable grays instead of near-background colors, so tools that print in "white" no longer disappear.
- Stricter contrast audit: border and surface separation for LCD/LED panels, bright ANSI variants, and dim terminal text.

## 2.0.0

- **Twenty named themes**: 10 dark (Obsidian, Carbon, Slate, Ink, Graphite, Espresso, Moss, Plum, Abyss, Dusk) and 10 light (Snow, Paper, Linen, Sepia, Mist, Cloud, Sage, Blush, Lavender, Stone). These replace the numbered Dark 1–5 and Light 1–5 shades.
- Each theme has its own surfaces, accent, syntax hues and terminal ANSI colors, generated from a single palette. The workbench, terminal and code always match.
- Much wider coverage: bracket-pair colorization, symbol and outline icons, command center, sticky scroll, inlay hints, merge editor, SCM graph, debug tokens, testing, notebooks, chat and inline chat, settings, and charts.
- Richer syntax scopes: decorators, doc tags, Rust lifetimes, JSX components, CSS selectors and values, YAML/TOML keys, shell, and Markdown links and lists.
- Automated WCAG contrast audit for every palette (`npm run check`).
- New die-cut sticker icon.

## 1.1.0

- Replaced the six branded dark variants with ten shade-based themes (AdaLabs Dark 1-5 and Light 1-5).

## 1.0.0

- Initial release as **AdaLabs Terminal**.
