# AdaLabs Terminal

Fourteen hand-tuned VS Code themes in **seven dark and light pairs**. Every theme follows the same few rules: calm, near-neutral surfaces, three levels of text, hairline borders, one accent used sparingly, and syntax colors that match the warmth of the background.

Each theme comes from a single palette. The editor, sidebar, tabs, status bar, terminal ANSI colors, bracket pairs, outline icons, diff and git states, and syntax all match each other. Switching themes changes the mood, not what each color means.

<p align="center">
  <img src="assets/screenshots/studio.png" width="49%" alt="AdaLabs Studio">
  <img src="assets/screenshots/ivory.png" width="49%" alt="AdaLabs Ivory">
</p>

![All fourteen AdaLabs Terminal themes](assets/preview.png)

## The range

Each family has a dark theme and its light twin, so you can switch with your OS and keep the same feel.

| Family | Dark | Light | Feel |
| --- | --- | --- | --- |
| **Monochrome** | **Onyx** | **Snow** | Black and white chrome with no accent, sharp saturated syntax |
| **Pastel** | **Studio** | **Daylight** | Neutral gray, darker side panels, soft teal, peach and pink syntax |
| **Clay** | **Ember** | **Ivory** | Warm charcoal and ivory paper with a terracotta accent |
| **Indigo** | **Nightfall** | **Glacier** | Blue-black and cool blue-white, hairline borders, indigo accent |
| **Notebook** | **Charcoal** | **Paper** | Soft gray text, warm-gray sidebar, muted named colors |
| **Classic** | **Midnight** | **Canvas** | Navy-black and crisp white, red and coral keywords, blue constants |
| **System** | **Titanium** | **Pearl** | Cool slate and bright white, system blue, bold keywords |

## Screenshots

These are rendered from the generated theme files. The sidebar, git colors, tabs, syntax, bracket pairs, terminal ANSI colors and status bar all come from each theme's own palette.

<table>
<tr><th width="50%">Dark</th><th width="50%">Light</th></tr>
<tr><td><img src="assets/screenshots/onyx.png" alt="AdaLabs Onyx"><br><b>Onyx</b>: Monochrome chrome on deep black, with crisp rose, lilac and green syntax.</td><td><img src="assets/screenshots/snow.png" alt="AdaLabs Snow"><br><b>Snow</b>: Pure white, black-and-gray chrome, sharp saturated syntax.</td></tr>
<tr><td><img src="assets/screenshots/studio.png" alt="AdaLabs Studio"><br><b>Studio</b>: Neutral gray editor, darker side panels and soft pastel syntax.</td><td><img src="assets/screenshots/daylight.png" alt="AdaLabs Daylight"><br><b>Daylight</b>: Off-white neutral with gray chrome and Studio's hues, deepened for light.</td></tr>
<tr><td><img src="assets/screenshots/ember.png" alt="AdaLabs Ember"><br><b>Ember</b>: Warm charcoal with a terracotta accent and earthy, low-glare syntax.</td><td><img src="assets/screenshots/ivory.png" alt="AdaLabs Ivory"><br><b>Ivory</b>: Warm ivory paper, clay-orange accent and calm, bookish syntax.</td></tr>
<tr><td><img src="assets/screenshots/nightfall.png" alt="AdaLabs Nightfall"><br><b>Nightfall</b>: Blue-black surfaces, hairline borders and an electric indigo accent.</td><td><img src="assets/screenshots/glacier.png" alt="AdaLabs Glacier"><br><b>Glacier</b>: Cool blue-white, crisp borders and an indigo accent.</td></tr>
<tr><td><img src="assets/screenshots/charcoal.png" alt="AdaLabs Charcoal"><br><b>Charcoal</b>: Dim neutral gray with soft text and muted, named-color syntax.</td><td><img src="assets/screenshots/paper.png" alt="AdaLabs Paper"><br><b>Paper</b>: White page, warm-gray sidebar and soft, muted named colors.</td></tr>
<tr><td><img src="assets/screenshots/midnight.png" alt="AdaLabs Midnight"><br><b>Midnight</b>: Deep navy-black with coral keywords and sky-blue constants.</td><td><img src="assets/screenshots/canvas.png" alt="AdaLabs Canvas"><br><b>Canvas</b>: Crisp white with cool-gray chrome, red keywords and navy strings.</td></tr>
<tr><td><img src="assets/screenshots/titanium.png" alt="AdaLabs Titanium"><br><b>Titanium</b>: Cool slate dark, bold pink keywords and a clean system blue.</td><td><img src="assets/screenshots/pearl.png" alt="AdaLabs Pearl"><br><b>Pearl</b>: Bright white, soft gray sidebar and bold magenta keywords.</td></tr>
</table>

## The rules

- **Panels stay in the background.** Surfaces step by a few percent of lightness, never by hue, so the code is the brightest thing on screen.
- **Three levels of text.** Primary, secondary and faint gray carry the hierarchy, not colored labels.
- **One accent, used sparingly.** It marks focus, the cursor, the active tab and badges. The Monochrome pair uses none at all.
- **Hairline borders.** Visible on LCD and OLED, but never a heavy frame.
- **Syntax matches the room.** Warm themes get warm syntax and cool themes get cool. Soft pastels on dark, the same hues deepened on light.

## One palette, everywhere

- **Workbench:** activity bar, sidebar, tabs, title bar, command center, status bar, menus, quick pick, notifications, settings, and chat all use the same surfaces and accent.
- **Terminal:** the 16 ANSI colors come from the theme's own palette, so `git status` looks like your diff gutter.
- **Syntax:** fixed roles in every theme. Keywords, functions, types, strings, numbers, properties, comments and regex each keep their role, and each theme tunes the hues. Includes TextMate and semantic tokens.
- **Everything else:** bracket-pair colors, outline and suggest icons, diff and merge, debug, testing, notebooks, minimap and scrollbars.

Body text is at least 9:1 against its background, and every syntax color meets WCAG AA (4.5:1). Comments meet at least 3.5:1, so they recede without becoming unreadable. Terminal colors, including the bright variants, meet 4:1, and panel borders are checked so they stay visible on LCD as well as OLED.

## Install

1. Open the Extensions view in VS Code and search for **AdaLabs Terminal**.
2. Install it, then run **Preferences: Color Theme** and pick any **AdaLabs** theme.

Tip: turn on `"window.autoDetectColorScheme": true` and set `workbench.preferredDarkColorTheme` and `workbench.preferredLightColorTheme` to the two themes of one family, for example *AdaLabs Ember* and *AdaLabs Ivory*, to follow your OS.

## Upgrading from 2.x

Version 3 replaces the 28 themes with 14. **Snow** and **Paper** keep their names with new colors. If you used a theme that was removed, VS Code falls back to its default; pick one of these instead:

| If you used | Try |
| --- | --- |
| Obsidian, Mono, Carbon | **Onyx** |
| Graphite, Stone | **Studio** |
| Espresso, Amber | **Ember** |
| Ink, Plum, Dusk, Frost (dark) | **Nightfall** |
| Slate, Abyss | **Midnight** |
| Moss, Phosphor | **Charcoal** |
| Mist, Cloud, Indigo, Lavender | **Glacier** |
| Linen, Sepia, Blush, Vermilion | **Ivory** |
| Sage, Fern, Porcelain | **Paper** or **Pearl** |

## Development

Themes are generated from [`scripts/palettes.mjs`](scripts/palettes.mjs). Edit a palette, then run:

```sh
npm run build     # contrast audit + regenerate themes/*.json and package.json theme list
npm run check     # contrast audit only
npm run package   # build + vsce package
npm run shots     # regenerate assets/preview.html and assets/screenshots/*.html
```

## Maintainer

**Abhishek Choudhury**: [www.abhishekchoudhury.com](https://www.abhishekchoudhury.com)

- Source: [github.com/yesabhishek/adalabs-terminal-theme](https://github.com/yesabhishek/adalabs-terminal-theme)
- Issues: [github.com/yesabhishek/adalabs-terminal-theme/issues](https://github.com/yesabhishek/adalabs-terminal-theme/issues)

MIT licensed.
