# Obsidian limitations

Use this record when reviewing skepvox or trying a new Obsidian release. A theme can style the elements the app exposes. Before accepting a mismatch, identify exactly what information or control is missing. Keep the part the theme can improve open for review.

The desktop checks on 27 December 2026 used Obsidian and installer 1.16.2 on macOS with skepvox 1.0.6 and 1.0.7. The test vault contained only synthetic notes. Earlier checks identify the theme version used.

## When Obsidian changes

1. Repeat each relevant example in a clean test vault with snippets and community plugins off. Keep the same note, font, text size, zoom and pane width. Check Default and skepvox where the cause is uncertain.
2. Compare Live Preview and Reading view in Light and Dark. Check desktop and a narrow pane. Repeat native gestures on the device. Record browser fixtures separately.
3. Add a dated result under the entry with the Obsidian version and installer or mobile build, skepvox version, platform, observation and evidence. Mark it **Still limited**, **Changed**, **Resolved** or **Unverified**. Keep the last confirmed version when a check is skipped.
4. If a new element, attribute, setting or native state makes a remedy possible, record it. Check the [minimum supported version](../manifest.json) before retiring a fallback. Keep a small reproduction here and put detailed measurements in [Testing](./TESTING.md).

## Footnote at the end of a line

**Still limited on 1 January 2027.** In Obsidian 1.16.2 on macOS, set the optional companion to Literata at 16 px. Use a 544 CSS px note pane with a 423.55 px text column. Put the caret outside this paragraph and define both footnotes below it.

```md
At dawn, a thin silver line crossed the inlet.[^1] The east lantern went dark just before our boat reached the jetty.[^2]
```

With both skepvox 1.0.13 and 1.0.14, Reading view kept the word "jetty." and its reference together on the last line. Live Preview left the word on the preceding line and wrapped the reference by itself. At pane widths of 518 and 664 px both modes agreed. The editor places its own zero-width widgets beside the reference. Recheck line breaking at these widths before changing spacing or the size of the marker.

## Switch views partway down the note

Compare the same visible words at the top, after a short scroll, with a block clipped by the top edge and again just past it. Keep the caret away from the sample. Switch to Reading and back, letting fonts, images and the layout settle each time.

Record the scroll offset and the position of at least two words relative to the top of the pane in CSS pixels. Subtract the first word's position from the second in each view. If that distance changes, inspect the intervening blocks. If all words move together, check scroll restoration and content above the viewport before adjusting the visible block.

**Desktop example with skepvox 1.0.6.** At 16 px, put four one-line paragraphs before six separate quotations named Alpha, Bravo, Cedar, Delta, Ember and Fir, each on one line like `> Alpha`. Leave one blank line between blocks. Follow the quotes with enough short paragraphs to keep scrolling.

- With the third quote at the top edge, the editor was scrolled 336 px and Reading restored 316 px. The third quote moved down 0.28 px while the sixth rose 29.44 px. The distance shrank by 29.72 px.
- Starting below the quotes at 525 px, Reading restored 476 px. The next seven words moved together by less than half a pixel. Checking only that last position would miss the spacing difference. Light and Dark agreed.

**Resolved in the theme on 27 December 2026.** The app chooses the restored offset. [skepvox 1.0.7](./TESTING.md#quotation-gaps-heading-wraps-and-links) applied the paragraph gap between separate top-level quotations. The distances matched at all six starting positions on the same Obsidian version. Use this case to distinguish a spacing regression from the image example below.

### Scroll restoration across an image

**Still limited in 1.16.2.** At 1152 × 650 with 16 px text, hide the inline title and collapse both sidebars. Write three one-line paragraphs, embed a 480 × 320 px PNG on its own line, then add `## Alpha` immediately above `Bravo`. Leave one blank between the other blocks. Add enough paragraphs to scroll and let the image load.

With about 180 px of the image above the viewport, switching from Reading at 360 px opened Live Preview at 501 px. Alpha moved up 141.09 px on screen. Its position in the document changed by just 0.09 px. The distance from Alpha to Bravo held at 26.92 px. Switching back restored 360 px in both schemes. Default also changed the scroll offset with the image clipped at the same point, from 332 to 491 px. Its block spacing differs.

**Retest** from Reading at 0, 75, 190, 325, 360 and 430 px. Compare document and screen positions in both directions. If the image moves in a new release, match how much is clipped. Look for a setting that keeps the same text in view. Avoid a fixed heading offset. At 0 and 75 px the scroll positions already matched. The [1.0.1 desktop test](./TESTING.md#desktop) records an earlier example in *Jetty*.

## Reading loses the number of blank lines

**Still limited in 1.16.2.** Start with the following two lines. Make two copies and insert one and two empty lines respectively between the heading and the paragraph. Put the caret elsewhere.

```md
## Alpha
Bravo
```

With both Default and skepvox, the rendered heading and paragraph had identical elements, attributes and content in all three versions. Live Preview kept each editable line. At 16 px in skepvox, the distance between the tops of the two words was 26.92, 52.83 and 78.73 px in the editor. Reading gave 26.92 px each time.

The same loss of information occurred before a checklist and a nested list. Inside a quote, compare `> ## Alpha` immediately followed by `> Bravo` with the same pair separated by a line containing only `>`. A theme can choose spacing for each structure. It cannot reconstruct different numbers of blanks from identical rendered markup. Preserve the author's editable lines.

**Still limited on 30 December 2026.** Obsidian and installer 1.16.2 on macOS rendered the same heading and paragraph HTML for all three inputs with skepvox 1.0.12. The [spacing change in 1.0.13](./TESTING.md#paragraphs-after-headings) keeps the ordinary paragraph gap in Reading. It matches one blank line after a heading. Live Preview and Source preserve the exact number of typed blanks.

**Retest** by looking for a distinct spacer, class or source position attribute that CSS can use on the rendered blocks. Compare the actual words again. If only one version wraps, check the available width and whitespace rules separately.

## The active line exposes Markdown

**Still limited in 1.16.2.** Move the caret into `## Alpha` and then to another line. At 16 px, the two visible number signs and the space moved the start of Alpha 30.92 px right. With the caret elsewhere the word returned to the Reading position in both schemes.

Keep the markers editable. Record active and inactive lines separately. A wrap difference with the caret elsewhere still warrants investigation.

**Retest** by checking whether the editor offers a separate marker area that keeps the text in place. Check caret movement, selecting the markers and folding the heading before relying on it.

## Properties can display different text

**Still limited in 1.16.2.** Set **Properties in document** to **Source**. Use a date property and a text property containing an aliased link to a note named Study.

```yaml
---
date: 2026-10-18
place: "[[Study|River]]"
---
```

Live Preview showed the stored date and quoted link. Reading showed `10/18/2026` in the test locale and `River`. CSS can align short rows and the first body line. A formatted value can wrap differently when the original spelling is absent from the displayed field.

**Retest** with short and wrapping values, zero and one blank after the closing delimiter and each Properties display setting. Check whether Reading exposes the literal value as a display option. Compare row positions separately from text formatting. See the [1.0.6 separator tests](./TESTING.md#106).

## Native menus and in-app menus

**Still limited in Obsidian 1.16.2 on macOS with skepvox 1.0.7.** Open the editor context menu with native menus enabled, then repeat with in-app menus. The native menu did not expose a row in the document. The in-app menu moved `.menu-item.selected` between actions with the arrow keys. The [selected-file wash](./TESTING.md#color-and-interaction-checks) applies to those in-app rows. macOS draws the native selection.

**Retest** the same two commands after a desktop or installer update. Check keyboard navigation with the pointer still. Confirm which menu is open before diagnosing a missing wash.

## Long choices in narrow Settings panes

**Still limited on 28 December 2026.** In Obsidian 1.16.2 on macOS, open General in a separate Settings window. With the [Settings changes in 1.0.8](./TESTING.md#settings-and-core-plugins), a 734 px window accommodated the full 237 px Date format picker on its own line. At 471 px with the scrollbar visible, only 152 px remained inside the row. The closed native picker displayed the beginning of the selected value. Its paired chevrons remained visible.

Obsidian also creates a hidden copy for sizing. Changing its position can alter the reported scroll width without revealing any more of the selected text. Keep the copy intact. Check the visible label and the choices in the open menu.

**Retest** after an app or installer update. Compare Date format and New link format in a narrow pane, then change the language in a disposable vault and repeat. Check whether the host now exposes a wrapping label or another way to show the full choice while closed.

## Saved font family names

**Confirmed on 28 December 2026.** In an isolated Obsidian 1.16.2 vault on macOS, the saved interface override `Skepvox JetBrains Mono` produced a warning even though the bundled fallback rendered. The registered family `skepvox Mono` cleared it. In the folded Duo test, all three font rows used the default and showed no warning.

CSS supplies the font family. Obsidian owns the saved override and its warning. Keep the warning available for genuinely missing fonts. In Appearance, open the affected font setting and remove only the old `Skepvox JetBrains Mono` entry to use the theme default. To select the bundled family explicitly, enter `skepvox Mono`.

**Retest** with no override, the old name, the registered name and an unrelated unavailable font. Check each font row separately.

## The iOS drawer exposes drag state

In the [skepvox 1.0.5 device test](./TESTING.md#side-panes) on a portrait iPhone 15 Pro, the native drawer moved while the web view's coordinates stayed fixed. The theme could detect dragging and release. It could not track the finger's position through a reversal. The [mobile rules](../src/mobile.css) use timed transitions.

**Retest** on a physical phone. Slowly open each drawer, pause, reverse direction, cancel and then complete the gesture. Look for a continuous, reversible progress value available to CSS. Repeat with Reduce Motion and check pinned panes separately. A browser replay of the open and closed states cannot establish native gesture behavior.
