// Generates themes/*.json, the package.json theme list and a contrast report
// from scripts/palettes.mjs. Run: node scripts/build.mjs [--check]
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { palettes } from "./palettes.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const checkOnly = process.argv.includes("--check");

// ── color helpers ─────────────────────────────────────────────
const hex = (h) => h.replace("#", "").slice(0, 6);
const rgb = (h) => [0, 2, 4].map((i) => parseInt(hex(h).slice(i, i + 2), 16));
const toHex = (c) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase();
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
const alpha = (h, a) => "#" + hex(h).toUpperCase() + Math.round(a * 255).toString(16).padStart(2, "0").toUpperCase();
const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
// A gray accent (white, black, near-fg) can't tint selections or the cursor,
// so those fall back to the keyword color / strongest text.
const isNeutral = (h) => { const c = rgb(h); return Math.max(...c) - Math.min(...c) < 16; };

const ansiWhiteLight = (p) => mix(p.muted, p.faint, 0.45);

// ── workbench colors ──────────────────────────────────────────
function workbench(p) {
  const dark = p.type === "dark";
  const s = p.syntax, a = p.ansi;
  const tint = isNeutral(p.accent) ? s.keyword : p.accent;
  const sel = alpha(tint, dark ? 0.28 : 0.2);
  const selInactive = alpha(tint, dark ? 0.16 : 0.12);
  const cursor = isNeutral(p.accent) ? p.fgStrong : p.accent;
  // Minimal themes draw syntax from one hue, so graph lanes use ANSI hues instead.
  const lanes = p.minimal ? [a.blue, a.green, a.magenta, a.yellow, a.cyan] : [s.keyword, s.string, s.type, s.number, s.func];
  const hover = dark ? mix(p.bg2, p.fg, 0.06) : mix(p.bg2, p.fgStrong, 0.05);
  const listActive = dark ? mix(p.bg2, p.fg, 0.12) : mix(p.bg2, p.fgStrong, 0.09);
  const find = s.number;
  const lineHl = dark ? mix(p.bg, p.fg, 0.04) : mix(p.bg, p.fgStrong, 0.035);
  const shadow = dark ? "#00000080" : alpha(p.fgStrong, 0.12);
  const accentHover = mix(p.accent, dark ? p.fgStrong : p.fgStrong, 0.15);
  const brightOf = (c) => mix(c, dark ? "#FFFFFF" : "#000000", dark ? 0.25 : 0.2);

  return {
    // base
    focusBorder: alpha(p.accent, 0.6),
    foreground: p.fg,
    disabledForeground: p.faint,
    descriptionForeground: p.muted,
    errorForeground: a.red,
    "icon.foreground": p.muted,
    "selection.background": sel,
    "widget.shadow": shadow,
    "widget.border": p.border,
    "sash.hoverBorder": p.accent,
    "toolbar.hoverBackground": hover,
    "toolbar.activeBackground": listActive,

    // window / title / command center
    "window.activeBorder": p.border,
    "window.inactiveBorder": p.border,
    "titleBar.activeBackground": p.bg2,
    "titleBar.activeForeground": p.fg,
    "titleBar.inactiveBackground": p.bg2,
    "titleBar.inactiveForeground": p.muted,
    "titleBar.border": p.border,
    "commandCenter.background": p.bg3,
    "commandCenter.foreground": p.fg,
    "commandCenter.activeBackground": listActive,
    "commandCenter.border": p.border,
    "commandCenter.activeBorder": alpha(p.accent, 0.5),
    "commandCenter.inactiveForeground": p.muted,
    "menubar.selectionBackground": hover,
    "menubar.selectionForeground": p.fgStrong,
    "menu.background": p.bg3,
    "menu.foreground": p.fg,
    "menu.selectionBackground": listActive,
    "menu.selectionForeground": p.fgStrong,
    "menu.separatorBackground": p.border,
    "menu.border": p.border,

    // activity bar
    "activityBar.background": p.bg2,
    "activityBar.foreground": p.fgStrong,
    "activityBar.inactiveForeground": p.faint,
    "activityBar.activeBorder": p.accent,
    "activityBar.activeBackground": "#00000000",
    "activityBar.border": p.border,
    "activityBar.dropBorder": p.accent,
    "activityBarBadge.background": p.accent,
    "activityBarBadge.foreground": p.accentFg,
    "activityBarTop.foreground": p.fgStrong,
    "activityBarTop.inactiveForeground": p.faint,
    "activityBarTop.activeBorder": p.accent,

    // side bar
    "sideBar.background": p.bg2,
    "sideBar.foreground": p.fg,
    "sideBar.border": p.border,
    "sideBar.dropBackground": alpha(p.accent, 0.14),
    "sideBarTitle.foreground": p.fgStrong,
    "sideBarSectionHeader.background": p.bg2,
    "sideBarSectionHeader.foreground": p.fgStrong,
    "sideBarSectionHeader.border": p.border,
    "sideBarStickyScroll.background": p.bg2,
    "sideBarStickyScroll.shadow": shadow,

    // lists & trees
    "list.activeSelectionBackground": listActive,
    "list.activeSelectionForeground": p.fgStrong,
    "list.activeSelectionIconForeground": p.fgStrong,
    "list.inactiveSelectionBackground": hover,
    "list.inactiveSelectionForeground": p.fg,
    "list.hoverBackground": hover,
    "list.hoverForeground": p.fgStrong,
    "list.focusBackground": listActive,
    "list.focusForeground": p.fgStrong,
    "list.focusOutline": alpha(p.accent, 0.6),
    "list.focusAndSelectionOutline": alpha(p.accent, 0.6),
    "list.highlightForeground": s.keyword,
    "list.focusHighlightForeground": s.keyword,
    "list.dropBackground": alpha(p.accent, 0.14),
    "list.errorForeground": a.red,
    "list.warningForeground": a.yellow,
    "list.invalidItemForeground": a.red,
    "list.deemphasizedForeground": p.faint,
    "listFilterWidget.background": p.bg3,
    "listFilterWidget.outline": p.accent,
    "listFilterWidget.noMatchesOutline": a.red,
    "tree.indentGuidesStroke": mix(p.bg2, p.fg, 0.18),
    "tree.inactiveIndentGuidesStroke": mix(p.bg2, p.fg, 0.08),

    // editor groups & tabs
    "editorGroup.border": p.border,
    "editorGroup.dropBackground": alpha(p.accent, 0.12),
    "editorGroupHeader.tabsBackground": p.bg2,
    "editorGroupHeader.tabsBorder": p.border,
    "editorGroupHeader.noTabsBackground": p.bg,
    "editorGroupHeader.border": p.border,
    "tab.activeBackground": p.bg,
    "tab.activeForeground": p.fgStrong,
    "tab.activeBorder": p.bg,
    "tab.activeBorderTop": p.accent,
    "tab.inactiveBackground": p.bg2,
    "tab.inactiveForeground": p.muted,
    "tab.border": p.border,
    "tab.hoverBackground": hover,
    "tab.hoverForeground": p.fgStrong,
    "tab.unfocusedActiveBackground": p.bg,
    "tab.unfocusedActiveForeground": p.muted,
    "tab.unfocusedActiveBorderTop": p.border,
    "tab.unfocusedInactiveForeground": p.faint,
    "tab.unfocusedHoverBackground": hover,
    "tab.lastPinnedBorder": p.border,
    "tab.dragAndDropBorder": p.accent,
    "editorPane.background": p.bg,
    "breadcrumb.background": p.bg,
    "breadcrumb.foreground": p.muted,
    "breadcrumb.focusForeground": p.fgStrong,
    "breadcrumb.activeSelectionForeground": p.fgStrong,
    "breadcrumbPicker.background": p.bg3,

    // editor
    "editor.background": p.bg,
    "editor.foreground": p.fg,
    "editorCursor.foreground": cursor,
    "editorCursor.background": p.bg,
    "editorLineNumber.foreground": p.faint,
    "editorLineNumber.activeForeground": p.fg,
    "editorLineNumber.dimmedForeground": mix(p.faint, p.bg, 0.4),
    "editor.lineHighlightBackground": lineHl,
    "editor.lineHighlightBorder": "#00000000",
    "editor.selectionBackground": sel,
    "editor.inactiveSelectionBackground": selInactive,
    "editor.selectionHighlightBackground": alpha(s.func, dark ? 0.16 : 0.14),
    "editor.selectionHighlightBorder": "#00000000",
    "editor.wordHighlightBackground": alpha(s.prop, dark ? 0.16 : 0.16),
    "editor.wordHighlightStrongBackground": alpha(s.keyword, dark ? 0.22 : 0.18),
    "editor.wordHighlightTextBackground": alpha(s.prop, 0.14),
    "editor.findMatchBackground": alpha(find, dark ? 0.4 : 0.38),
    "editor.findMatchBorder": find,
    "editor.findMatchHighlightBackground": alpha(find, dark ? 0.18 : 0.2),
    "editor.findRangeHighlightBackground": alpha(find, 0.08),
    "editor.rangeHighlightBackground": alpha(s.keyword, 0.08),
    "editor.hoverHighlightBackground": alpha(s.keyword, 0.12),
    "editor.linkedEditingBackground": alpha(s.keyword, 0.12),
    "editor.foldBackground": alpha(s.keyword, 0.07),
    "editor.foldPlaceholderForeground": p.muted,
    "editorLink.activeForeground": s.keyword,
    "editorWhitespace.foreground": alpha(p.faint, 0.6),
    "editorIndentGuide.background1": mix(p.bg, p.fg, 0.1),
    "editorIndentGuide.activeBackground1": mix(p.bg, p.fg, 0.32),
    "editorRuler.foreground": mix(p.bg, p.fg, 0.1),
    "editorCodeLens.foreground": p.faint,
    "editorInlayHint.foreground": p.muted,
    "editorInlayHint.background": alpha(p.bg4, 0.5),
    "editorInlayHint.typeForeground": mix(s.type, p.muted, 0.4),
    "editorInlayHint.parameterForeground": mix(s.prop, p.muted, 0.4),
    "editorGhostText.foreground": alpha(p.muted, 0.8),
    "editorLightBulb.foreground": a.yellow,
    "editorLightBulbAutoFix.foreground": s.keyword,
    "editorBracketMatch.background": alpha(s.func, 0.16),
    "editorBracketMatch.border": alpha(s.func, 0.7),
    "editorBracketHighlight.foreground1": s.number,
    "editorBracketHighlight.foreground2": s.type,
    "editorBracketHighlight.foreground3": s.func,
    "editorBracketHighlight.foreground4": s.keyword,
    "editorBracketHighlight.foreground5": s.string,
    "editorBracketHighlight.foreground6": s.regex,
    "editorBracketHighlight.unexpectedBracket.foreground": a.red,
    "editorBracketPairGuide.activeBackground1": alpha(s.number, 0.6),
    "editorBracketPairGuide.activeBackground2": alpha(s.type, 0.6),
    "editorBracketPairGuide.activeBackground3": alpha(s.func, 0.6),
    "editorBracketPairGuide.activeBackground4": alpha(s.keyword, 0.6),
    "editorBracketPairGuide.activeBackground5": alpha(s.string, 0.6),
    "editorBracketPairGuide.activeBackground6": alpha(s.regex, 0.6),
    "editorUnnecessaryCode.opacity": "#000000AA",
    "editorStickyScroll.background": p.bg,
    "editorStickyScroll.shadow": shadow,
    "editorStickyScrollHover.background": hover,

    // diagnostics
    "editorError.foreground": a.red,
    "editorWarning.foreground": a.yellow,
    "editorInfo.foreground": a.blue,
    "editorHint.foreground": a.green,
    "problemsErrorIcon.foreground": a.red,
    "problemsWarningIcon.foreground": a.yellow,
    "problemsInfoIcon.foreground": a.blue,

    // gutter & overview ruler & minimap
    "editorGutter.background": p.bg,
    "editorGutter.addedBackground": a.green,
    "editorGutter.modifiedBackground": a.blue,
    "editorGutter.deletedBackground": a.red,
    "editorGutter.foldingControlForeground": p.muted,
    "editorOverviewRuler.border": "#00000000",
    "editorOverviewRuler.background": p.bg,
    "editorOverviewRuler.errorForeground": alpha(a.red, 0.7),
    "editorOverviewRuler.warningForeground": alpha(a.yellow, 0.7),
    "editorOverviewRuler.infoForeground": alpha(a.blue, 0.7),
    "editorOverviewRuler.findMatchForeground": alpha(find, 0.8),
    "editorOverviewRuler.selectionHighlightForeground": alpha(s.func, 0.6),
    "editorOverviewRuler.addedForeground": alpha(a.green, 0.7),
    "editorOverviewRuler.modifiedForeground": alpha(a.blue, 0.7),
    "editorOverviewRuler.deletedForeground": alpha(a.red, 0.7),
    "editorOverviewRuler.bracketMatchForeground": alpha(s.func, 0.6),
    "minimap.background": p.bg,
    "minimap.findMatchHighlight": alpha(find, 0.7),
    "minimap.selectionHighlight": alpha(s.keyword, 0.5),
    "minimap.errorHighlight": alpha(a.red, 0.7),
    "minimap.warningHighlight": alpha(a.yellow, 0.7),
    "minimapGutter.addedBackground": a.green,
    "minimapGutter.modifiedBackground": a.blue,
    "minimapGutter.deletedBackground": a.red,
    "minimapSlider.background": alpha(p.muted, 0.14),
    "minimapSlider.hoverBackground": alpha(p.muted, 0.22),
    "minimapSlider.activeBackground": alpha(p.muted, 0.3),
    "scrollbar.shadow": shadow,
    "scrollbarSlider.background": alpha(p.muted, dark ? 0.2 : 0.22),
    "scrollbarSlider.hoverBackground": alpha(p.muted, dark ? 0.32 : 0.34),
    "scrollbarSlider.activeBackground": alpha(p.muted, dark ? 0.44 : 0.46),

    // widgets
    "editorWidget.background": p.bg3,
    "editorWidget.foreground": p.fg,
    "editorWidget.border": p.border,
    "editorWidget.resizeBorder": p.accent,
    "editorSuggestWidget.background": p.bg3,
    "editorSuggestWidget.foreground": p.fg,
    "editorSuggestWidget.border": p.border,
    "editorSuggestWidget.highlightForeground": s.keyword,
    "editorSuggestWidget.focusHighlightForeground": s.keyword,
    "editorSuggestWidget.selectedBackground": listActive,
    "editorSuggestWidget.selectedForeground": p.fgStrong,
    "editorSuggestWidgetStatus.foreground": p.muted,
    "editorHoverWidget.background": p.bg3,
    "editorHoverWidget.foreground": p.fg,
    "editorHoverWidget.border": p.border,
    "editorHoverWidget.highlightForeground": s.keyword,
    "editorHoverWidget.statusBarBackground": p.bg2,
    "editorMarkerNavigation.background": p.bg3,
    "editorMarkerNavigationError.background": a.red,
    "editorMarkerNavigationWarning.background": a.yellow,
    "editorMarkerNavigationInfo.background": a.blue,
    "debugExceptionWidget.background": p.bg3,
    "debugExceptionWidget.border": a.red,
    "quickInput.background": p.bg3,
    "quickInput.foreground": p.fg,
    "quickInputTitle.background": p.bg2,
    "quickInputList.focusBackground": listActive,
    "quickInputList.focusForeground": p.fgStrong,
    "quickInputList.focusIconForeground": p.fgStrong,
    "pickerGroup.foreground": s.keyword,
    "pickerGroup.border": p.border,
    "keybindingLabel.background": alpha(p.bg4, 0.6),
    "keybindingLabel.foreground": p.fg,
    "keybindingLabel.border": p.border,
    "keybindingLabel.bottomBorder": p.border,

    // inputs & controls
    "input.background": dark ? mix(p.bg, p.bg3, 0.6) : p.bg,
    "input.foreground": p.fg,
    "input.border": p.border,
    "input.placeholderForeground": p.faint,
    "inputOption.activeBackground": alpha(p.accent, 0.22),
    "inputOption.activeBorder": alpha(p.accent, 0.6),
    "inputOption.activeForeground": p.fgStrong,
    "inputOption.hoverBackground": hover,
    "inputValidation.errorBackground": p.bg3,
    "inputValidation.errorBorder": a.red,
    "inputValidation.warningBackground": p.bg3,
    "inputValidation.warningBorder": a.yellow,
    "inputValidation.infoBackground": p.bg3,
    "inputValidation.infoBorder": a.blue,
    "dropdown.background": p.bg3,
    "dropdown.listBackground": p.bg3,
    "dropdown.foreground": p.fg,
    "dropdown.border": p.border,
    "checkbox.background": p.bg3,
    "checkbox.foreground": p.fgStrong,
    "checkbox.border": p.border,
    "checkbox.selectBackground": p.bg3,
    "checkbox.selectBorder": p.accent,
    "button.background": p.accent,
    "button.foreground": p.accentFg,
    "button.hoverBackground": accentHover,
    "button.border": "#00000000",
    "button.separator": alpha(p.accentFg, 0.4),
    "button.secondaryBackground": p.bg4,
    "button.secondaryForeground": p.fg,
    "button.secondaryHoverBackground": mix(p.bg4, p.fg, 0.1),
    "extensionButton.prominentBackground": p.accent,
    "extensionButton.prominentForeground": p.accentFg,
    "extensionButton.prominentHoverBackground": accentHover,
    "extensionButton.background": p.accent,
    "extensionButton.foreground": p.accentFg,
    "extensionButton.hoverBackground": accentHover,
    "extensionBadge.remoteBackground": p.accent,
    "extensionBadge.remoteForeground": p.accentFg,
    "extensionIcon.starForeground": s.number,
    "extensionIcon.verifiedForeground": s.keyword,
    "badge.background": p.accent,
    "badge.foreground": p.accentFg,
    "progressBar.background": p.accent,
    "settings.headerForeground": p.fgStrong,
    "settings.modifiedItemIndicator": p.accent,
    "settings.focusedRowBackground": alpha(p.bg4, 0.4),
    "settings.rowHoverBackground": alpha(p.bg4, 0.25),
    "settings.focusedRowBorder": alpha(p.accent, 0.5),
    "settings.dropdownBackground": p.bg3,
    "settings.checkboxBackground": p.bg3,
    "settings.textInputBackground": dark ? mix(p.bg, p.bg3, 0.6) : p.bg,
    "settings.numberInputBackground": dark ? mix(p.bg, p.bg3, 0.6) : p.bg,

    // status bar
    "statusBar.background": p.bg2,
    "statusBar.foreground": p.muted,
    "statusBar.border": p.border,
    "statusBar.focusBorder": p.accent,
    "statusBar.noFolderBackground": p.bg2,
    "statusBar.noFolderForeground": p.muted,
    "statusBar.noFolderBorder": p.border,
    "statusBar.debuggingBackground": a.yellow,
    "statusBar.debuggingForeground": dark ? p.bg : "#FFFFFF",
    "statusBar.debuggingBorder": a.yellow,
    "statusBarItem.hoverBackground": hover,
    "statusBarItem.hoverForeground": p.fgStrong,
    "statusBarItem.activeBackground": listActive,
    "statusBarItem.remoteBackground": p.accent,
    "statusBarItem.remoteForeground": p.accentFg,
    "statusBarItem.remoteHoverBackground": accentHover,
    "statusBarItem.prominentBackground": p.bg4,
    "statusBarItem.prominentForeground": p.fgStrong,
    "statusBarItem.prominentHoverBackground": mix(p.bg4, p.fg, 0.1),
    "statusBarItem.errorBackground": a.red,
    "statusBarItem.errorForeground": dark ? p.bg : "#FFFFFF",
    "statusBarItem.warningBackground": a.yellow,
    "statusBarItem.warningForeground": dark ? p.bg : "#FFFFFF",
    "statusBarItem.focusBorder": p.accent,

    // panel & terminal
    "panel.background": p.bg,
    "panel.border": p.border,
    "panel.dropBorder": p.accent,
    "panelTitle.activeBorder": p.accent,
    "panelTitle.activeForeground": p.fgStrong,
    "panelTitle.inactiveForeground": p.muted,
    "panelInput.border": p.border,
    "panelSection.border": p.border,
    "panelSectionHeader.background": p.bg2,
    "panelStickyScroll.background": p.bg,
    "outputView.background": p.bg,
    "terminal.background": p.bg,
    "terminal.foreground": p.fg,
    "terminal.border": p.border,
    "terminal.selectionBackground": sel,
    "terminal.inactiveSelectionBackground": selInactive,
    "terminal.findMatchBackground": alpha(find, 0.4),
    "terminal.findMatchBorder": find,
    "terminal.findMatchHighlightBackground": alpha(find, 0.2),
    "terminal.dropBackground": alpha(p.accent, 0.14),
    "terminal.tab.activeBorder": p.accent,
    "terminalCursor.foreground": cursor,
    "terminalCursor.background": p.bg,
    "terminalCommandDecoration.defaultBackground": p.faint,
    "terminalCommandDecoration.successBackground": a.green,
    "terminalCommandDecoration.errorBackground": a.red,
    "terminalOverviewRuler.cursorForeground": alpha(p.accent, 0.6),
    "terminalOverviewRuler.findMatchForeground": alpha(find, 0.6),
    "terminalStickyScroll.background": p.bg,
    "terminal.ansiBlack": dark ? mix(p.bg, "#000000", 0.4) : p.fgStrong,
    "terminal.ansiBrightBlack": dark ? p.faint : p.muted,
    // On light backgrounds "white" text must still be readable (tools print
    // with it assuming a dark terminal), so it maps to mid grays.
    "terminal.ansiWhite": dark ? p.fg : ansiWhiteLight(p),
    "terminal.ansiBrightWhite": dark ? p.fgStrong : mix(ansiWhiteLight(p), p.bg, 0.25),
    "terminal.ansiRed": a.red,
    "terminal.ansiBrightRed": brightOf(a.red),
    "terminal.ansiGreen": a.green,
    "terminal.ansiBrightGreen": brightOf(a.green),
    "terminal.ansiYellow": a.yellow,
    "terminal.ansiBrightYellow": brightOf(a.yellow),
    "terminal.ansiBlue": a.blue,
    "terminal.ansiBrightBlue": brightOf(a.blue),
    "terminal.ansiMagenta": a.magenta,
    "terminal.ansiBrightMagenta": brightOf(a.magenta),
    "terminal.ansiCyan": a.cyan,
    "terminal.ansiBrightCyan": brightOf(a.cyan),

    // notifications & banners
    "notifications.background": p.bg3,
    "notifications.foreground": p.fg,
    "notifications.border": p.border,
    "notificationCenter.border": p.border,
    "notificationCenterHeader.background": p.bg2,
    "notificationCenterHeader.foreground": p.fgStrong,
    "notificationToast.border": p.border,
    "notificationLink.foreground": s.keyword,
    "notificationsErrorIcon.foreground": a.red,
    "notificationsWarningIcon.foreground": a.yellow,
    "notificationsInfoIcon.foreground": a.blue,
    "banner.background": p.bg4,
    "banner.foreground": p.fgStrong,
    "banner.iconForeground": p.accent,

    // git & scm
    "gitDecoration.addedResourceForeground": a.green,
    "gitDecoration.modifiedResourceForeground": a.yellow,
    "gitDecoration.deletedResourceForeground": a.red,
    "gitDecoration.renamedResourceForeground": a.cyan,
    "gitDecoration.untrackedResourceForeground": a.green,
    "gitDecoration.ignoredResourceForeground": p.faint,
    "gitDecoration.conflictingResourceForeground": a.magenta,
    "gitDecoration.submoduleResourceForeground": a.blue,
    "gitDecoration.stageModifiedResourceForeground": a.yellow,
    "gitDecoration.stageDeletedResourceForeground": a.red,
    "scmGraph.foreground1": lanes[0],
    "scmGraph.foreground2": lanes[1],
    "scmGraph.foreground3": lanes[2],
    "scmGraph.foreground4": lanes[3],
    "scmGraph.foreground5": lanes[4],
    "scmGraph.historyItemRefColor": lanes[0],
    "scmGraph.historyItemRemoteRefColor": lanes[2],
    "scmGraph.historyItemBaseRefColor": lanes[3],

    // diff & merge
    "diffEditor.insertedTextBackground": alpha(a.green, dark ? 0.2 : 0.2),
    "diffEditor.removedTextBackground": alpha(a.red, dark ? 0.2 : 0.18),
    "diffEditor.insertedLineBackground": alpha(a.green, dark ? 0.09 : 0.1),
    "diffEditor.removedLineBackground": alpha(a.red, dark ? 0.09 : 0.08),
    "diffEditorGutter.insertedLineBackground": alpha(a.green, 0.18),
    "diffEditorGutter.removedLineBackground": alpha(a.red, 0.18),
    "diffEditor.diagonalFill": alpha(p.border, 0.8),
    "diffEditor.border": p.border,
    "diffEditor.unchangedRegionBackground": p.bg2,
    "merge.currentHeaderBackground": alpha(a.green, 0.4),
    "merge.currentContentBackground": alpha(a.green, 0.14),
    "merge.incomingHeaderBackground": alpha(a.blue, 0.4),
    "merge.incomingContentBackground": alpha(a.blue, 0.14),
    "merge.commonHeaderBackground": alpha(p.muted, 0.4),
    "merge.commonContentBackground": alpha(p.muted, 0.14),

    // peek view
    "peekView.border": p.accent,
    "peekViewEditor.background": p.bg2,
    "peekViewEditorGutter.background": p.bg2,
    "peekViewEditor.matchHighlightBackground": alpha(find, 0.3),
    "peekViewResult.background": p.bg3,
    "peekViewResult.fileForeground": p.fgStrong,
    "peekViewResult.lineForeground": p.muted,
    "peekViewResult.selectionBackground": listActive,
    "peekViewResult.selectionForeground": p.fgStrong,
    "peekViewResult.matchHighlightBackground": alpha(find, 0.3),
    "peekViewTitle.background": p.bg3,
    "peekViewTitleLabel.foreground": p.fgStrong,
    "peekViewTitleDescription.foreground": p.muted,

    // debug & testing
    "debugToolBar.background": p.bg3,
    "debugToolBar.border": p.border,
    "editor.stackFrameHighlightBackground": alpha(a.yellow, 0.14),
    "editor.focusedStackFrameHighlightBackground": alpha(a.green, 0.14),
    "debugIcon.breakpointForeground": a.red,
    "debugIcon.breakpointDisabledForeground": p.faint,
    "debugIcon.breakpointUnverifiedForeground": p.muted,
    "debugIcon.breakpointCurrentStackframeForeground": a.yellow,
    "debugIcon.startForeground": a.green,
    "debugIcon.pauseForeground": a.blue,
    "debugIcon.stopForeground": a.red,
    "debugIcon.disconnectForeground": a.red,
    "debugIcon.restartForeground": a.green,
    "debugIcon.stepOverForeground": a.blue,
    "debugIcon.stepIntoForeground": a.blue,
    "debugIcon.stepOutForeground": a.blue,
    "debugIcon.continueForeground": a.green,
    "debugIcon.stepBackForeground": a.blue,
    "debugTokenExpression.name": s.prop,
    "debugTokenExpression.value": p.fg,
    "debugTokenExpression.string": s.string,
    "debugTokenExpression.boolean": s.number,
    "debugTokenExpression.number": s.number,
    "debugTokenExpression.error": a.red,
    "debugConsole.infoForeground": a.blue,
    "debugConsole.warningForeground": a.yellow,
    "debugConsole.errorForeground": a.red,
    "debugConsole.sourceForeground": p.muted,
    "debugConsoleInputIcon.foreground": p.accent,
    "testing.iconPassed": a.green,
    "testing.iconFailed": a.red,
    "testing.iconErrored": a.red,
    "testing.iconSkipped": p.muted,
    "testing.iconQueued": a.yellow,
    "testing.iconUnset": p.faint,
    "testing.runAction": a.green,
    "testing.peekBorder": a.red,
    "testing.peekHeaderBackground": p.bg3,

    // symbol icons (outline, breadcrumbs, suggest) follow syntax roles
    "symbolIcon.arrayForeground": s.number,
    "symbolIcon.booleanForeground": s.number,
    "symbolIcon.classForeground": s.type,
    "symbolIcon.colorForeground": s.regex,
    "symbolIcon.constantForeground": s.number,
    "symbolIcon.constructorForeground": s.func,
    "symbolIcon.enumeratorForeground": s.type,
    "symbolIcon.enumeratorMemberForeground": s.number,
    "symbolIcon.eventForeground": s.func,
    "symbolIcon.fieldForeground": s.prop,
    "symbolIcon.fileForeground": p.muted,
    "symbolIcon.folderForeground": p.muted,
    "symbolIcon.functionForeground": s.func,
    "symbolIcon.interfaceForeground": s.type,
    "symbolIcon.keyForeground": s.prop,
    "symbolIcon.keywordForeground": s.keyword,
    "symbolIcon.methodForeground": s.func,
    "symbolIcon.moduleForeground": s.string,
    "symbolIcon.namespaceForeground": s.string,
    "symbolIcon.nullForeground": s.number,
    "symbolIcon.numberForeground": s.number,
    "symbolIcon.objectForeground": s.type,
    "symbolIcon.operatorForeground": s.op,
    "symbolIcon.packageForeground": s.string,
    "symbolIcon.propertyForeground": s.prop,
    "symbolIcon.referenceForeground": s.keyword,
    "symbolIcon.snippetForeground": p.muted,
    "symbolIcon.stringForeground": s.string,
    "symbolIcon.structForeground": s.type,
    "symbolIcon.textForeground": p.fg,
    "symbolIcon.typeParameterForeground": s.type,
    "symbolIcon.unitForeground": s.number,
    "symbolIcon.variableForeground": s.prop,

    // text / markdown / welcome
    "textLink.foreground": s.keyword,
    "textLink.activeForeground": mix(s.keyword, p.fgStrong, 0.25),
    "textBlockQuote.background": p.bg2,
    "textBlockQuote.border": p.accent,
    "textCodeBlock.background": p.bg3,
    "textPreformat.foreground": s.number,
    "textPreformat.background": alpha(p.bg4, 0.6),
    "textSeparator.foreground": p.border,
    "walkThrough.embeddedEditorBackground": p.bg2,
    "welcomePage.background": p.bg,
    "welcomePage.tileBackground": p.bg3,
    "welcomePage.tileHoverBackground": p.bg4,
    "welcomePage.tileBorder": p.border,
    "welcomePage.progress.foreground": p.accent,
    "walkthrough.stepTitle.foreground": p.fgStrong,

    // notebook
    "notebook.cellBorderColor": p.border,
    "notebook.cellEditorBackground": p.bg2,
    "notebook.focusedCellBorder": alpha(p.accent, 0.7),
    "notebook.focusedEditorBorder": alpha(p.accent, 0.7),
    "notebook.cellToolbarSeparator": p.border,
    "notebook.selectedCellBackground": alpha(p.bg4, 0.3),
    "notebook.cellHoverBackground": alpha(p.bg4, 0.18),
    "notebookStatusSuccessIcon.foreground": a.green,
    "notebookStatusErrorIcon.foreground": a.red,
    "notebookStatusRunningIcon.foreground": a.blue,

    // chat / inline chat
    "chat.requestBackground": p.bg2,
    "chat.requestBorder": p.border,
    "chat.slashCommandBackground": alpha(p.accent, 0.18),
    "chat.slashCommandForeground": p.fgStrong,
    "chat.avatarBackground": p.bg4,
    "chat.avatarForeground": p.fgStrong,
    "inlineChat.background": p.bg3,
    "inlineChat.border": p.border,
    "inlineChat.shadow": shadow,
    "inlineChatInput.background": dark ? mix(p.bg, p.bg3, 0.6) : p.bg,
    "inlineChatInput.border": p.border,
    "inlineChatInput.focusBorder": alpha(p.accent, 0.6),

    // charts
    "charts.foreground": p.fg,
    "charts.lines": p.border,
    "charts.red": a.red,
    "charts.blue": a.blue,
    "charts.yellow": a.yellow,
    "charts.orange": s.number,
    "charts.green": a.green,
    "charts.purple": a.magenta,
  };
}

// ── syntax ────────────────────────────────────────────────────
function tokenColors(p) {
  const s = p.syntax, a = p.ansi;
  const kw = p.keywordStyle ?? "";
  const t = (name, scope, foreground, fontStyle) => ({ name, scope, settings: fontStyle === undefined ? { foreground } : { foreground, fontStyle } });
  return [
    t("Comments", ["comment", "punctuation.definition.comment", "string.quoted.docstring", "comment.block.documentation"], s.comment, "italic"),
    t("Doc tags", ["storage.type.class.jsdoc", "entity.name.type.instance.jsdoc", "keyword.other.phpdoc", "comment.block.documentation storage"], mix(s.comment, s.keyword, 0.5), "italic"),
    t("Keywords", ["keyword", "keyword.control", "storage.type", "storage.modifier", "keyword.other.unit"], s.keyword, kw),
    t("Imports", ["keyword.control.import", "keyword.control.export", "keyword.control.from", "keyword.import", "keyword.control.as"], s.keyword, kw),
    t("Operators & punctuation", ["keyword.operator", "punctuation.accessor", "punctuation.separator", "punctuation.terminator", "punctuation.section", "meta.brace", "punctuation.definition.parameters", "punctuation.definition.block"], s.op),
    t("Word operators", ["keyword.operator.new", "keyword.operator.expression", "keyword.operator.logical.python", "keyword.operator.word", "storage.type.function.arrow", "keyword.operator.typeof", "keyword.operator.instanceof"], s.keyword),
    t("Strings", ["string", "string.quoted", "punctuation.definition.string", "string.template"], s.string),
    t("Template expression", ["punctuation.definition.template-expression", "punctuation.section.embedded"], s.keyword),
    t("Regex & escapes", ["string.regexp", "constant.character.escape", "constant.other.placeholder"], s.regex),
    t("Numbers & constants", ["constant.numeric", "constant.language", "constant.character", "support.constant", "variable.other.constant", "variable.other.enummember", "constant.other"], s.number),
    t("Variables", ["variable", "variable.other", "variable.other.readwrite", "meta.definition.variable"], p.fg),
    t("Parameters", ["variable.parameter", "meta.parameter", "variable.parameter.function"], s.prop, "italic"),
    t("Language variables", ["variable.language", "variable.language.this", "variable.language.self", "variable.language.super", "variable.parameter.function.language.special.self.python"], s.keyword, "italic"),
    t("Properties", ["variable.other.property", "variable.other.object.property", "support.variable.property", "meta.object-literal.key", "entity.name.variable.field", "variable.other.member"], s.prop),
    t("Functions", ["entity.name.function", "support.function", "variable.function", "meta.function-call entity.name.function", "entity.name.method", "support.function.builtin"], s.func),
    t("Types", ["entity.name.type", "entity.name.class", "entity.name.struct", "entity.name.enum", "entity.name.union", "entity.name.trait", "support.class", "support.type", "entity.other.inherited-class", "entity.name.interface", "storage.type.primitive", "storage.type.built-in", "support.type.primitive"], s.type),
    t("Namespaces & modules", ["entity.name.namespace", "entity.name.module", "entity.name.type.module", "support.type.object.module", "entity.name.package", "storage.modifier.import.java", "storage.modifier.package.java"], s.string),
    t("Decorators & annotations", ["meta.decorator", "entity.name.function.decorator", "punctuation.decorator", "storage.type.annotation", "punctuation.definition.annotation", "meta.attribute", "entity.name.function.macro", "support.function.macro"], s.type, "italic"),
    t("Rust lifetimes", ["entity.name.type.lifetime", "punctuation.definition.lifetime", "storage.modifier.lifetime"], s.regex, "italic"),
    t("Tags", ["entity.name.tag", "punctuation.definition.tag", "support.class.component"], s.keyword),
    t("Components", ["entity.name.tag.component", "support.class.component.tsx", "support.class.component.jsx"], s.type),
    t("Attributes", ["entity.other.attribute-name", "entity.other.attribute-name.html"], s.prop, "italic"),
    t("CSS selectors", ["entity.other.attribute-name.class.css", "entity.other.attribute-name.id.css", "entity.other.attribute-name.pseudo-class", "entity.other.attribute-name.pseudo-element", "entity.name.tag.css"], s.type),
    t("CSS properties", ["support.type.property-name.css", "support.type.vendored.property-name.css", "meta.property-name", "variable.css", "variable.scss", "variable.other.less"], s.prop),
    t("CSS values", ["support.constant.property-value", "meta.property-value", "support.constant.font-name"], s.number),
    t("Colors", ["constant.other.color", "support.constant.color"], s.regex),
    t("Data keys", ["support.type.property-name.json", "source.json support.type.property-name", "entity.name.tag.yaml", "support.type.property-name.toml", "keyword.key.toml", "entity.name.tag.toml"], s.keyword),
    t("Data keys depth", ["source.json meta.structure.dictionary.value meta.structure.dictionary support.type.property-name"], s.type),
    t("Shell", ["support.function.builtin.shell", "entity.name.command.shell"], s.func),
    t("Shell variables", ["variable.other.normal.shell", "variable.other.special.shell", "punctuation.definition.variable.shell"], s.prop),
    t("Invalid", ["invalid", "invalid.illegal"], a.red, "bold"),
    t("Deprecated", ["invalid.deprecated"], p.faint, "strikethrough"),
    t("Headings", ["markup.heading", "markup.heading entity.name", "entity.name.section.markdown", "punctuation.definition.heading.markdown"], s.keyword, "bold"),
    t("Bold", ["markup.bold", "punctuation.definition.bold"], p.fgStrong, "bold"),
    t("Italic", ["markup.italic", "punctuation.definition.italic"], s.type, "italic"),
    t("Underline", ["markup.underline"], s.keyword, "underline"),
    t("Strikethrough", ["markup.strikethrough"], p.faint, "strikethrough"),
    t("Links", ["markup.underline.link", "string.other.link", "meta.link.inline.markdown", "markup.underline.link.image"], s.func),
    t("Link text", ["string.other.link.title.markdown", "string.other.link.description.markdown"], s.prop),
    t("Quotes", ["markup.quote", "punctuation.definition.quote.begin.markdown"], s.comment, "italic"),
    t("Lists", ["punctuation.definition.list.begin.markdown", "beginning.punctuation.definition.list.markdown"], s.number),
    t("Inline code", ["markup.inline.raw", "markup.fenced_code", "markup.raw.block", "markup.inline.raw.string.markdown"], s.string),
    t("Fenced language", ["fenced_code.block.language", "markup.fenced_code.block.markdown punctuation.definition"], s.comment),
    t("Inserted", ["markup.inserted", "markup.inserted.git_gutter", "meta.diff.header.to-file", "punctuation.definition.to-file"], a.green),
    t("Deleted", ["markup.deleted", "markup.deleted.git_gutter", "meta.diff.header.from-file", "punctuation.definition.from-file"], a.red),
    t("Changed", ["markup.changed", "markup.changed.git_gutter"], a.yellow),
    t("Diff headers", ["meta.diff.header", "meta.diff.range", "meta.separator"], s.type),
    t("Log info", ["token.info-token"], a.blue),
    t("Log warn", ["token.warn-token"], a.yellow),
    t("Log error", ["token.error-token"], a.red),
    t("Log debug", ["token.debug-token"], a.magenta),
  ];
}

function semanticTokenColors(p) {
  const s = p.syntax;
  return {
    namespace: s.string,
    type: s.type, "type.defaultLibrary": s.type, class: s.type, enum: s.type, interface: s.type, struct: s.type, typeParameter: { foreground: s.type, italic: true },
    parameter: { foreground: s.prop, italic: true },
    variable: p.fg, "variable.readonly": s.number, "variable.defaultLibrary": s.keyword,
    property: s.prop, "property.readonly": s.prop,
    enumMember: s.number,
    event: s.func, function: s.func, method: s.func, "function.defaultLibrary": s.func,
    macro: s.type, decorator: { foreground: s.type, italic: true },
    keyword: p.keywordStyle === "bold" ? { foreground: s.keyword, bold: true } : s.keyword,
    modifier: p.keywordStyle === "bold" ? { foreground: s.keyword, bold: true } : s.keyword, selfKeyword: { foreground: s.keyword, italic: true },
    comment: { foreground: s.comment, italic: true },
    string: s.string, number: s.number, regexp: s.regex, operator: s.op, label: s.keyword,
    lifetime: { foreground: s.regex, italic: true },
    "*.deprecated": { strikethrough: true },
  };
}

// ── contrast audit ────────────────────────────────────────────
function audit(p) {
  const issues = [];
  const need = (label, fg, bg, min) => { const c = contrast(fg, bg); if (c < min) issues.push(`${label} ${c.toFixed(2)} < ${min}`); };
  for (const [role, c] of Object.entries(p.syntax)) need(`syntax.${role}`, c, p.bg, role === "comment" ? 3.5 : role === "op" ? 4 : 4.5);
  for (const [role, c] of Object.entries(p.ansi)) need(`ansi.${role}`, c, p.bg, 4);
  need("fg", p.fg, p.bg, 9); need("fg/sidebar", p.fg, p.bg2, 9);
  need("muted", p.muted, p.bg2, 4.5); need("faint (line numbers)", p.faint, p.bg, 2.2);
  need("button text", p.accentFg, p.accent, 4.5);
  // Panel edges must stay visible on LCD/LED panels that lift blacks and
  // wash out near-whites, not just on OLED.
  need("border/editor", p.border, p.bg, 1.15);
  need("line highlight/menus (bg3)", p.bg3, p.bg, 1.08);
  // Terminal: bright variants and the grays tools use for dim text.
  const brightOf = (c) => mix(c, p.type === "dark" ? "#FFFFFF" : "#000000", p.type === "dark" ? 0.25 : 0.2);
  for (const [role, c] of Object.entries(p.ansi)) need(`ansi.bright${role}`, brightOf(c), p.bg, 4);
  need("ansi.brightBlack (dim text)", p.type === "dark" ? p.faint : p.muted, p.bg, p.type === "dark" ? 2.5 : 4.5);
  if (p.type === "light") need("ansi.white", ansiWhiteLight(p), p.bg, 3);
  if (p.minimal && p.type === "dark") need("fg not pure white on black (OLED bloom)", "#FFFFFF", p.fg, 1.05);
  return issues;
}

// ── write ─────────────────────────────────────────────────────
const label = (p) => `AdaLabs ${p.name}`;
let failed = 0;
for (const p of palettes) {
  const issues = audit(p);
  if (issues.length) { failed++; console.log(`✗ ${p.name}: ${issues.join("; ")}`); }
}
if (failed) { console.error(`\n${failed} palette(s) failed contrast checks.`); process.exit(1); }
console.log(`✓ ${palettes.length} palettes pass contrast checks`);
if (checkOnly) process.exit(0);

const themesDir = join(root, "themes");
mkdirSync(themesDir, { recursive: true });
for (const f of readdirSync(themesDir)) if (f.endsWith(".json")) unlinkSync(join(themesDir, f));
for (const p of palettes) {
  const theme = { $schema: "vscode://schemas/color-theme", name: label(p), type: p.type, semanticHighlighting: true, colors: workbench(p), tokenColors: tokenColors(p), semanticTokenColors: semanticTokenColors(p) };
  writeFileSync(join(themesDir, `${p.slug}.json`), JSON.stringify(theme, null, 2) + "\n");
}

const pkgPath = join(root, "package.json");
const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
pkg.contributes.themes = palettes.map((p) => ({ label: label(p), uiTheme: p.type === "dark" ? "vs-dark" : "vs", path: `./themes/${p.slug}.json` }));
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");
console.log(`✓ wrote ${palettes.length} themes and updated package.json`);
