# Testing skepvox

When Obsidian changes, revisit the [known limits and release checks](./OBSIDIAN-LIMITATIONS.md). For layout reviews, [switch views partway down the note](./OBSIDIAN-LIMITATIONS.md#switch-views-partway-down-the-note) as well as at the top.

## 1.0.16

### Scrolling after an embedded Base

On 2 January 2027, WebKit build 2311 reproduced the [1.0.15 failure](#1015) in mobile Reading view. Adding a paragraph after an embedded Base left the short 24 px gap in place. The theme now checks the last content block directly so WebKit updates the spacing when a new block appears.

With 1.0.16, Chromium and WebKit builds 2227 and 2311 passed the [embedded Base checks](../tests/native.mjs) at 393, 466 and 951 CSS px. Adding text restored the host's 311 px fixture padding in Reading view and Live Preview. Removing it restored 24 px on the Duo and the 86 px bottom allowance on the phone with floating controls. Reading view also passed repeated insertions and removals of paragraphs and headings with and without a footer.

### Accent colors

The [contrast checks](../tests/contrast.mjs) compare the solid accent with both HSL values in Light and Dark at standard and increased contrast. With skepvox plugin 0.2.18, Chromium and WebKit checked all eight palettes at 393 and 466 px. Chromium also simulated forced colors. These checks compare the colors supplied to controls. Native iOS icons were outside this test.

Clean Obsidian 1.16.2 vaults on macOS opened the theme and companion in Live Preview and Reading view. Upgrading from theme 1.0.15 and plugin 0.2.17 preserved the saved choices and test note. The 477 reference files and 68 folders in [Tide Atlas](#tide-atlas-after-the-move) matched the archived 15 Pro and composite Duo inventories. Mobile coverage used browser fixtures. We did not repeat the physical device checks or refresh the gallery for this patch.

## 1.0.15

### Reopening Live Preview on the folded Duo

On 2 January 2027, we reloaded a saved note four times on a folded iPhone Duo running iOS 27.4 with native controls on the right, line numbers enabled and Midnight Reading selected. We loaded the 1.0.15 stylesheet in memory and verified its digest on each reload. In all four runs the first clear editor frame in the wired screen capture showed the numbers on the right. At 466 × 678 CSS px, the text started at 18 px and occupied 324 px. The number column started at 346 px and stayed there as the native bar appeared. After restoring the installed 1.0.13 stylesheet, the numbers appeared on the left for about 117 ms before moving right.

The theme can use the rail side before the native bar appears. In two runs WebKit briefly calculated a left column before loading the stylesheet. We saw no corresponding jump on screen. These were document reloads inside the running app. A full quit and relaunch, a note restored partway down and folding during editing remain unverified on hardware.

The [startup test](../tests/regressions.mjs) reproduced the jump with 1.0.14 in Chromium and WebKit. It compares the title, writing column and line numbers before and after the native bar appears, with and without the pane marker. It checks Reading view and Live Preview in both schemes, the default and a chosen text size, and line numbers on and off. The test also checks that a missing, left or conflicting rail signal and an unfolded screen do not trigger early placement.

In a separate browser comparison, 56 layouts per engine covered rotation, changing rail sides, unfolding and returning to the front screen. Early placement matched the settled 1.0.14 layout. The other positions stayed unchanged. The companion checks passed across eight palettes and five font choices.

In clean Obsidian 1.16.2 vaults on macOS, we switched between Live Preview and Reading view at 610 and 1140 px in Light and Dark. Desktop numbers stayed on the left. Typing and undo worked in both schemes. The [heading comparison](../tests/view-parity.mjs) now measures words from the top of each heading block in both views, since WebKit can position an inline span below that edge.

The full suite passed with Chromium and WebKit build 2227 using [the local executable option](#local-checks). WebKit build 2311 also passed the startup test. In the [embedded Base test](../tests/native.mjs) on that build, adding a paragraph after a Base in Reading view left 24 px of bottom padding instead of restoring 311 px. We reproduced this separately with both 1.0.14 and 1.0.15. The behavior on a physical phone remains unverified.

All 477 reference files and 68 folders in [Tide Atlas](#tide-atlas-after-the-move) matched the saved 29 December phone inventory and a fresh Duo inventory. The comparison flagged one additional empty note on the Duo. We left it in place. The existing gallery is unchanged.

## 1.0.14

### Search, PDF thumbnails and reading cues

On 1 January 2027, a disposable Obsidian 1.16.2 vault on macOS loaded the packaged theme and skepvox plugin 0.2.16. With a pointer over the second Search result, the first result kept its active highlight and inset focus ring until the next arrow key. Selecting the second PDF page transferred the reversed number from page 1 to page 2. Check that the thumbnail corners, frame, shadow and focus cues stay unchanged, including during loading.

In a date and time property, focus the minutes and open the calendar. The underline follows the field segment. Move keyboard focus from 1 January to 8 January. Today's mark stays on 1 January. The Footnotes pane uses a short mark for an uncited entry. The open-link button keeps its original position and click area.

Across eight palettes, five font choices and two modes, 23 text starts in a paragraph with two references and the measured controls kept their positions in all 80 comparisons with 1.0.13. The [existing Literata line break](./OBSIDIAN-LIMITATIONS.md#footnote-at-the-end-of-a-line) depends on pane width. Disabling the companion restored the standalone colors in both the main window and a second window.

The [browser checks](../tests/reading-cues.mjs) exercise active Search matches, page labels, citation links, Backlinks beside and below a note, dates and focused field segments in Chromium and WebKit. They include both schemes, enlarged text, right-to-left layout, print and contrast settings. The companion checks the four selected text and background pairs and footnote link contrast in all 40 font and palette combinations per engine.

On an iPhone 15 Pro in Dark, we loaded the packaged CSS in memory in Tide Atlas. Its digest matched the release file. All 110 sampled word positions stayed fixed in each view. In Backlinks below the note, 11 elements changed color and all 53 measured boxes kept their positions and sizes. The read-only USB comparison matched 477 files and 68 folders on desktop. The test restored the original view and Backlinks setting. System pickers and native touch gestures were outside this comparison.

Folded, unfolded and split layouts used 466, 951 and 469 CSS px browser fixtures. We did not repeat the physical Duo comparison or refresh the device gallery for this patch.

## 1.0.13

### Paragraphs after headings

On 30 December 2026, we compared 1.0.12 with the spacing change in 1.0.13 in disposable Obsidian 1.16.2 vaults on macOS. Put one blank between each heading and its first paragraph. Check all six heading levels at 16 px in Light and Dark, then switch views partway through a note with three sections. Use a wide pane and a narrow one that wraps the first heading. Keep the caret away from the headings.

In 1.0.12 each paragraph after H2 through H6 lost about 25.9 CSS px in Reading. By the third section, the text moved up 77.6 px. With the regular paragraph margin restored, all three paragraph starts stayed within 0.1 CSS px of their Live Preview positions. We repeated the check with Midnight Reading. Live Preview and Source also preserved zero, one and two blanks. [Reading cannot distinguish those inputs](./OBSIDIAN-LIMITATIONS.md#reading-loses-the-number-of-blank-lines).

The [browser checks](../tests/view-parity.mjs) compare the paragraph gap with a real blank line at multiple font sizes, including both phone rail positions. The [compact block checks](../tests/frontmatter.mjs) cover adjacent headings, quotes, callouts and simple lists. Mobile coverage for this change used Chromium and WebKit fixtures. A physical phone was unavailable.

## 1.0.12

Chromium and WebKit checked resolved, missing and external links in Reading view and Live Preview in Light and Dark. The tests include hover and links inside highlights. The theme sets a 0.5 CSS px underline on the anchor or editor label. Missing notes keep a dotted underline, including on hover.

This release used browser fixtures for mobile layouts. No physical phone was attached for a fresh Tide Atlas comparison. The earlier phone captures predate the change. Check the painted line as well as the computed style on each device. Browser rounding can make 0.5 px and 1 px look identical. Verify the dotted pattern and trailing external icon.

## 1.0.11

### Bases and embedded passages

On 29 December 2026, we tested Table, Cards, List and Kanban in a disposable Obsidian 1.16.2 vault on macOS. All four views kept twelve records in both standalone schemes and across seven palette choices with five fonts. We opened a card from the keyboard, collapsed and reopened a group, followed a passage to its source and returned, and typed and undid text beside a quoted embed.

Compare the same words in Reading view and Live Preview after the fonts settle. Start with the caret away from the passage. Include a three-level quote inside a block embed, an embed inside a three-level quote and a quote around an embedded quote. Compare the surrounding paragraphs and the starts of bullet, number and task text. Shrink the text while the note is open to catch a stale block height. In the compact Properties form, check the opening and closing dashes, colons, keys and values against Source mode.

The [browser checks](../tests/native.mjs) cover grouped and ungrouped List headers, card corners, touch targets, nested guides and the distinction between a block and a whole section. Chromium and WebKit also check all 44 vertical pixels of a toolbar target at rest and the scroll boundary below a fixed file path. When a Base ends a mobile note, the theme limits the extra bottom space to 24 px on the Duo. On iPhones with floating controls and no side rail, it reserves the app's bottom spacing and keeps the Base clear of the line numbers. Check that adding a paragraph after the Base restores the native end space and removing it brings back the shorter gap.

On physical devices running Obsidian 1.16.2, scripted checks in the test vault compared 36 text positions in light and dark. Line wrapping and horizontal positions matched between Reading view and Live Preview. The maximum vertical difference was 0.37 CSS px on the iPhone 15 Pro and 0.1 CSS px on the Duo. The seven palettes matched across Reading, Live Preview and Source for the compact properties.

The Duo ran with Files pinned and closed at 951 × 669 and on the 466 × 678 front screen. The last card and New remained reachable. In the unfolded USB frame, the first letter of the vault name and all six root folder icons started at pixel 62. The toolbar gap measured about 8 px for List and Table, and 14 px for Cards and Kanban.

We replayed a 220 CSS px scroll on a note ending in a twelve-row embedded table. Both Reading and Live Preview stopped at 74 px with Files pinned, 4 px with Files closed and 65 px on the folded front screen. The path background remained transparent, the toolbar stayed fully visible and the final row cleared the bottom by about 51 px. These distances describe this fixture. Larger tables and notes with material below the embed still need vertical scrolling.

On the 393 × 852 iPhone 15 Pro, the same 220 px scroll stopped at 57 px in both views. The table started at the text edge, 40 px from the left. The selector cleared the line numbers and retained all 44 vertical pixels of its hit area. Check the final row against the floating buttons in a full device capture. The app's web view alone omits those buttons.

In standalone Kanban and Cards, compare the leading edge of the selector with the first column or card at the start of horizontal scrolling. On the 15 Pro both began at 12 CSS px across all seven palettes. The gap below the selector stayed at 14.2 px. In the dark Kanban capture, the two painted edges both started at image pixel 36. Grouped List kept its 16 px inset. The selector in an embedded Table and the table itself started at 40 CSS px in both views. Chromium and WebKit checked both writing directions and the separate spacing in embedded views. The physical Duo checks preceded the final selector adjustments.

The packaged theme loaded in fresh macOS vaults on its own and with the companion plugin. The leading edges matched in Kanban, Cards and the embedded Table. The release stylesheet differs from the final 15 Pro test copy only in the version comment. Stylelint reported 47 warnings and no errors. The warnings cover 36 relational selectors, seven inline style overrides and four browser compatibility checks for text decoration, hanging punctuation and columns.

Manual checks still include taps, swipes, drag cancellation, keyboard dismissal and folding during an edit. Also check a separate Split View sidebar, Android, assistive technology and the system print dialog.

### Mobile drawer blur

**The drawer and the exposed part of the note should look like one continuous surface.** Blur softens the note behind the drawer. Judge the result by how hard it is to see the join. Keep the drawer text, icons and controls sharp.

- On a portrait iPhone and on the **folded iPhone Duo's front screen**, open Files on the left and Backlinks on the right. Keep the Duo's side rail sharp. Check the straight edge, both rounded corners and the area under the clock and battery.
- Repeat in Light and Dark and after changing palettes. If the background darkens on one side and abruptly lightens on the other, match the drawer shading and the color under its corners to the visible note edge before increasing blur. Check the join at normal reading distance.
- On a physical phone, [swipe slowly, pause, reverse and cancel](./OBSIDIAN-LIMITATIONS.md#the-ios-drawer-exposes-drag-state). Then open fully and close. Watch for a stripe or flash. The note should return to full clarity. Test Reduce Motion separately with blur off.

This check covers overlay drawers. On the unfolded Duo, keep a pinned pane and the note sharp. See the [separate Split View checks](#side-panes).

## 1.0.10

On 29 December 2026 we compared the previous and new styles in a disposable Obsidian 1.16.2 vault at 393 and 1080 px in Light and Dark. We switched between Reading view, Live Preview and Source at the top, middle and end of a note. All 60 comparisons retained the same scroll positions, document heights and coordinates for 1,285 sampled words. The comparison checks for changes within each view. Obsidian can still move the page when switching views.

With the companion plugin, we opened and dismissed a file menu in each palette. Only the targeted file showed the leading line, and the filename stayed in place. The chapter buttons matched the edges and sampled background of Reading Notes in both views at two widths across all seven palettes.

Chromium and WebKit covered phone and Duo layouts, enlarged text, touch targets and keyboard controls. The desktop Tide Atlas matched the two saved inventories across 473 files and 68 folders. No physical phone, Duo or Android tap, keyboard or gesture checks were run for this version.

## 1.0.9

On 28 December 2026, two builds from a clean copy produced the same stylesheet. The desktop tests in Obsidian 1.16.2 covered the five font choices, including the native app fonts, in a temporary vault and a detached Settings window. Chromium and WebKit checked the seven palettes and both drawer edges at 393 and 466 px. The 36 Stylelint warnings match 1.0.8.

On a physical iPhone with Tide Atlas, the open plugin showed the new backgrounds for all three light and four dark palettes. The five font choices changed the interface. With Dracula active, opening Files and Backlinks on each side applied a 14 px blur and 0.42 opacity to the note. The device used the same stylesheet as the packaged theme. The desktop vault matched the 27 December mobile and Duo inventories across 473 files and 68 folders.

We did not retest on a physical Duo or Android device, take a new pair of phone inventories or repeat the partial swipe checks for this font change.

## 1.0.8

### Settings and core plugins

On 28 December 2026 we checked the [Settings changes](./UI-POLISH.md) on desktop and on the Duo. The release stylesheet differs from the device preview only in its version comment. The current desktop Tide Atlas matched the saved 27 December inventories from both phones across 473 files and 68 folders. We did not collect new phone inventories for this release.

#### Desktop Obsidian

- In an isolated macOS vault with Obsidian 1.16.2, open all 21 destinations in Light and Dark with all 29 core plugins enabled. The Hotkeys list had 230 commands. Sync showed the signed-out actions. No production accounts or secrets were needed.
- Open General in the separate Settings window at 471, 663, 664, 665, 734 and 1080 px. Open, Log in and Sign up each measured 104 × 32 px in both schemes. At 734 px, the date picker occupied 237 px on a second line. The weekday picker stayed beside its description at 167 px. See the [narrow picker limit](./OBSIDIAN-LIMITATIONS.md#long-choices-in-narrow-settings-panes).
- Move from minus to plus to the Quick font size adjustment row and then its switch. The stepper halves had a 2 px inset outline. The row retained the native inset indicator. The switch had a 2 px outline with a 2 px offset. At 471 px, the reset, value and both halves stayed within the form insets.
- On New Tab, Command-N and Command-O retained 13 px type with about 8 px on each end of the badge. Check that their fills and labels match the file extension badges.
- In a note with repeated headings and three short lines after each, compare the fifth heading in Reading and Live Preview at offsets 0, 325 and 440 px. Its top differed by less than 0.1 px at 1080 and 475 px in both schemes.

#### Folded Duo

The physical device used Light. The test applied temporary CSS to Obsidian's own Settings sheet and previewed Dark by changing the sheet's theme class. The app's theme and preferences stayed in place. We restored the stylesheet and class after each run.

- The 466 × 678 viewport opened a 450 × 670 sheet. The index had 18 visible entries. We measured 16 panes and the Navigation, Editor toolbar and Editor commands screens. We skipped the personal Keychain and Sync panes. The groups measured 358 px wide with 318 px available inside. All 18 visible pickers across the 16 panes had a transparent chevron background.
- The Core plugins gear measured 44 × 44 px, with 8 px before the 63 × 28 switch. A nine-point hit test included the corners and three separate points on the switch. Each stepper half measured 47 × 44 px. Neither the switch position nor the scheme changed the control dimensions.
- Scroll to the end of the index, General, Appearance, Editor and Core plugins. The final row ended at least 100 px above the bottom in each case. The title stayed at the same height.

#### Unfolded Duo

On the same physical device, the 951 × 669 app window had an 84 px trailing inset. Settings opened in its own 653 × 661 sheet with no horizontal safe area insets. Use the sheet width when checking the layout. A second rail allowance would shift everything to the left.

- In Light and a temporary Dark preview, we checked 157 rows across the index and 16 panes, plus Navigation, Editor toolbar and Editor commands. The groups had equal 16 px outer margins. The 581 px field area held a 384 px theme picker, an 8 px gap and a 189 px Manage button. All 18 visible pickers kept the field fill behind the arrows. We found no clipped labels, overlapping controls or horizontal pane overflow.
- The Core plugins gear passed all nine hit tests, including the corners. Three points on the neighboring switch still reached the switch. The 44 px gear, 8 px gap and 47 × 44 px stepper halves matched the folded layout.
- On the index, General, Appearance, Editor and Core plugins, compare the top, 180 px down and the end. The title stayed centered and at the same height. At the end, the index left 190 px below the last row. The four panes each left 100 px.

Both Duo runs used the existing system text scale. The Dark preview covered the web content. We restored Light and the installed stylesheet, then closed the test sheet. The device checks excluded personal Keychain and Sync screens, live account and update operations, gesture cancellation, the software keyboard, larger system text and Split View.

#### Browser fixtures

Chromium and WebKit exercise [Settings controls](../tests/settings.mjs), [Appearance](../tests/appearance.mjs) and [contrast](../tests/contrast.mjs). Check both sides of the 400 px pane breakpoint, the fixed track, individual focus stops, a disabled stepper limit, a busy action, an invalid folder, a long font name with a warning, a right-to-left pane and double text at 320 px. Forced colors are checked in Chromium. The 38 Appearance layouts per engine include short and translated actions and both measured Duo sheet sizes at the device's 11/12 text scale. The lowest sampled Appearance label contrast was 6.10 to 1.

## 1.0.7

### Color and interaction checks

We used an isolated Obsidian 1.16.2 vault on macOS with Light and Dark, 16 px text and the in-app menu enabled.

- **Menus and Files.** Leave the pointer still and arrow from Add link to Add external link. Only the target took the selected-file wash (`#d1cec5` or `#322c40`). Shift+ArrowUp in Files gave the moving end of a range a stronger fill (`#bbb8b4` or `#454259`). The open file retained its own shade. Dragging a file left one rounded fill with a transparent layer behind it.
- **Highlights.** Select just "tide" in `==morning tide rises==`. Repeat with an internal link and an external link inside a blue highlight. Forward selections in Reading and reversed selections in Live Preview measured 7.02:1 in Light and 5.55:1 in Dark. The left and right extensions still measure 0.12 em and 0.07 em. In Source, selected Light H5 and H6 reached 5.75:1 and 5.04:1. The key, colon and value in the selected YAML header each reached 7.76:1. Dark retained separate syntax colors.
- **Callouts and tables.** Compare the 15 built-in callout types in each view. All showed a tint and a 2 px edge across four color families. Check the nested heading in an info callout, a collapsed tip and a warning containing a table. A selected Light H6 measured 7.26:1 in Reading and 7.76:1 in Live Preview. Moving across three ordinary body rows gave the same hover fill on each.
- **Canvas and notices.** Finish editing group labels on wheat, navy and gray. The desktop renderer chose black, white and black respectively. We also checked six preset card colors. Both actions in a Light notice used the message ink. A progress bar showed `#fafafa` on `#262626`. While pressing a New Tab action, the shortcut and icon followed the label.
- **Scrolling.** Switch views with a short heading immediately followed by a blue highlight, then two separate quotations and a final paragraph. At 0, 295, 500 and 610 px, the sampled word positions differed by at most 0.1 CSS px. Each round trip returned to its starting scroll offset. For extra blank lines see [Reading loses the number of blank lines](./OBSIDIAN-LIMITATIONS.md#reading-loses-the-number-of-blank-lines).

The [contrast tests](../tests/contrast.mjs) exercise both schemes in Chromium and WebKit. They check the six named marks, painted selection contrast, switch rows with other controls, table hover, the Canvas fallback and print tag colors. Chromium also checks simulated forced colors. We checked increased contrast and forced colors by emulation. The print check used a copy of the rendered note in the app's print container.

Stylelint reported no errors and 31 warnings. Of these, 24 concern scoped `:has()` selectors, including three for focused Settings controls. Five cover existing inline layout overrides. Two concern text decoration and hanging punctuation.

### Quoted headings, selection and keyboard focus

On 27 December 2026 we checked the following changes in an isolated Obsidian 1.16.2 vault on macOS at 16 px in Light and Dark.

- **Quoted headings.** Compare `> ## Cedar` with its Reading counterpart, then move the caret into the heading and back out. The text retained its heading color at all six levels. We also checked a nested quote, working and missing links, quote markers and body text. The 120 heading text spans sampled across the desktop checks kept their bounds and type settings.
- **Contrast.** Select fifth- and sixth-level headings in Reading and Live Preview. In Light, the painted contrast ratios rose from 4.34:1 and 3.38:1 to 5.75:1 and 5.04:1. An active sixth-level heading reached 4.77:1. Resting colors and the sampled Dark colors stayed the same. Sample the painted selection because computed styles can report the previous heading's color.
- **Appearance.** In Font size, move between minus and plus with Tab and Shift+Tab while hovering over the other button. Only the focused half took the wash. Both targets stayed 52 × 32 px. Quick font size adjustment highlighted its whole row. With increased contrast the switch showed a 2 px outline outside its track.

Chromium and WebKit checked heading colors and contrast at desktop and phone widths and focus on both buttons in all 32 Appearance layouts per engine.

### Quotation gaps, heading wraps and links

On 27 December 2026 we compared 1.0.6 and 1.0.7 in Obsidian 1.16.2 on macOS. The isolated test vault used 16 px text, both color schemes and no snippets or community plugins.

- **Separate quotations.** Switch from Live Preview to Reading and back at 0, 260, 336, 440, 525 and 640 px in the [six-quote example](./OBSIDIAN-LIMITATIONS.md#switch-views-partway-down-the-note). The distance from the first quote to the sixth had shortened by 49.53 px. With the local build the distances matched. All 12 round trips kept their scroll positions. Across 150 paired word positions the largest vertical difference was 0.094 px. Nested quotes, callouts and paragraphs inside a quote kept their internal spacing.
- **Heading wraps.** Use `## Measure the water just before dawn and check the lights by the bridge` with `Check here` on the next line. At 355.39 px the heading now takes two lines in both views. The 25.92 px shift below it is gone. We checked all six levels at that width and a second-level heading at four nearby widths. We also moved the caret, folded and unfolded the heading and repeated with line numbers. The first-level heading still matches the following paragraph with one blank line. Without that blank, Reading leaves 25.91 px more space.
- **Internal links.** Hover over missing `[[West Reef]]` beside existing `[[Study]]`. The dots and muted ink stayed visible in both views. The working link kept its color in `==[[Study]]==` and `==Lighthouse [[Study]]==`. All five tested links, including a highlighted missing link, kept their bounds.

The [browser tests](../tests/view-parity.mjs) compare paragraph and quotation gaps, the line containing each heading word, active headings, raw Source mode, link focus and hover, and the default and six named highlights. Chromium and WebKit each checked 288 heading combinations across both schemes, desktop, portrait and both folded Duo rail positions.

## 1.0.6

- The frontmatter tests cover both Duo rail positions in Dark and Light, with source YAML or the property form. With zero or one blank line, the first body line starts at the same height in Reading view and Live Preview. A second typed blank stays editable.
- In the folded Duo layout at 466 × 678, WebKit measured an 8.72 CSS px shift with 1.0.5 and no shift with 1.0.6. Across 48 comparisons per engine covering both rail positions, portrait phones and desktop, the largest difference was 0.016 CSS px in WebKit and zero in Chromium.
- In Obsidian on macOS, a note with four short properties followed by a bold paragraph aligned within 0.1 CSS px in both schemes, with and without a blank after the closing delimiter.
- With the markup from that note, WebKit and Chromium measured zero shift at the folded Duo size in both schemes and both rail positions. The 473 files and 68 folders in the desktop test vault matched the phone inventories captured for 1.0.5 earlier the same day. Neither physical phone was connected for the 1.0.6 layout checks.

## 1.0.5

### Reading and navigation

- In Obsidian 1.16.2 on macOS, 15 pairs of Reading view and Live Preview samples from *Jetty*, *Lists* and *Measure* differed by at most 0.094 CSS px at matching text positions. The checks used both schemes and 14, 16 and 20 px text. At 16 px, the first guide sits 8 px from the paragraph edge. Each level adds 24 px. Bullets, numbered items, tasks and quotes use the same neutral guide and starting mark.
- In Tide Atlas on the iPhone 15 Pro, the center of New Tab moved to the 196.5 px midpoint of the 393 px screen. On the unfolded Duo the pinned tree and the trees in both halves of Split View move 8 CSS px left to match the native title. In Dark and Light the folder icons start within one physical pixel of the T in Tide Atlas across the portrait, folded, pinned and Split View captures. The three marks in the pinned Lists example line up with the folder guides at 28.5, 52.5 and 76.5 CSS px.
- The wired iPhone and Duo inventories each matched all 473 files and 68 folders on desktop. The [gallery](./SCREENSHOTS.md) contains 23 desktop, 10 portrait and 37 Duo captures. We retook the affected scenes after each layout change. We verified the packaged files on macOS and the Duo. The iPhone 15 Pro used the same effect before the Duo layout changes.

### Side panes

- The note softens behind either drawer in portrait. On iPhone 15 Pro, a slow swipe exposed the drag and release states to CSS. The native view moved while the web view's coordinates stayed fixed. During a drag the blur increases to 2.5 px over 850 ms. On release it settles at 14 px or fades to zero over 245 ms. Reversing direction mid-drag cannot change the target until release.
- Check both drawers in Dark and Light. Look for a continuous background under the clock and battery on the portrait phone. On the folded Duo and in Split View, check the rail and the note separately. The rail stays sharp. In the full unfolded layout, the pinned pane and the note both stay sharp.

### Browser checks

Chromium and WebKit each checked 78 layout frames, 30 list cases, 24 text size cases, 56 quote marks, 32 Appearance layouts and 96 theme browser transitions. The drawer checks cover both sides, both schemes, cancelled drags, pinned panes, the two Split View positions and Reduce Motion. These tests replay CSS states. They do not simulate native gesture travel. Landscape phone and Reduce Motion checks used browser fixtures.

Stylelint reported 28 warnings and no errors. Review the 21 scoped `:has()` uses, five overrides of inline styles and two compatibility warnings for text decoration and hanging punctuation when updating Obsidian.

## 1.0.4

The [Appearance review](./UI-POLISH.md) covers the main pane, desktop sidebar and community theme browser. Chromium and WebKit each checked 32 Appearance layouts, six theme detail layouts and 96 phone theme browser transitions. Checks include narrow windows, long labels, focus, press feedback and matching fills across platforms. The lowest measured control label contrast across eight accent settings was 6.10 to 1.

On an iPhone 15 Pro, temporary Dark previews showed a full-width color scheme picker and update button, two 47 × 44 px stepper targets and equal gaps around the font size. We verified the release stylesheet in the installed theme listing. Both actions measured 321 × 44 px. The page and description used violet-black, with a raised panel for the buttons.

On macOS, Obsidian 1.16.2 rendered the release stylesheet in Tide Atlas. Matching text positions in Reading and Live Preview differed by less than 0.1 px in both schemes at 810 and 1440 px. The stylesheet digest matched the one tested on the phone. The desktop and wired phone inventories matched all 473 files and 68 folders. The Duo comparison used its December 25 inventory.

Final desktop Settings and mobile Light checks used browser fixtures. We did not repeat physical Duo, landscape or larger system text checks. The gallery still shows 1.0.2.

## 1.0.3

In Obsidian 1.16.2 on macOS, the Tide Atlas test note reproduced the missing marks at quote levels two and three. With the updated stylesheet, all three levels had a starting mark in Reading and Live Preview. The measured text positions stayed the same. The release build changes only the version comment from that test.

Chromium and WebKit checked nested quotes through eight levels in Live Preview, including skipped levels and returns to a parent. Each engine also compared 96 mobile theme browser layouts with the theme enabled and disabled. The buttons kept the native width, gap and corner shape across portrait, folded, unfolded and Split View layouts. Body text contrast measured 14.74:1 in Dark and 10.85:1 in Light.

The browser checks used `npm run test:browser -- --no-screenshots`. This run skipped pixel sampling and fresh device captures. The final mobile layout was tested in browser fixtures. The gallery still shows 1.0.2.

## 1.0.2

We used isolated copies of Tide Atlas in Obsidian 1.16.2 on macOS and iOS with community plugins and snippets disabled. The test installs kept the previous version label during development. The packaged stylesheet differs from the final device build only in its version comment. Earlier results below apply to their named releases.

### Reading and Live Preview

- In *Heading spacing*, compare the heading on line 27 with the quote immediately below on line 28. The quote starts on the next line and its guide stays within that line. With Properties set to Visible, Source and Hidden, 85 matched positions across both views differed vertically by less than 0.1 CSS px. Headings add no automatic gap. Live Preview preserves typed blanks. Where Obsidian produces the same markup with and without a blank line, Reading cannot recover the difference from CSS.
- With zero or one blank line after the closing YAML delimiter, both views leave one line before the body. Live Preview keeps additional source lines editable. Check the first value, the checkbox, the next row and the first heading after the fields. Dates, quoted links and multiline YAML can have different representations in a native property field. The two delimiters and field punctuation share a color distinct from the keys in Source.
- Test bullets, numbered lists and tasks with two spaces, four spaces and tabs. Obsidian accepted the hierarchy in both views. The editor can represent a partial indent with `.cm-indent-spacing`. A desktop pixel check covered 128 branches across seven examples in both views, including loose and wrapped items and nesting seven levels deep. Every branch had a starting mark and a continuous rule. Another 38 paths stayed clear with guides disabled.
- Compare the [quote continuations](../README.md#quotes) at one, two and three levels. A line without a repeated marker starts under the preceding text. The rounded 1.6 px mark sits at the start of the 1 px guide. The same positioning held for all 60 list marks sampled across both schemes, three list types and both views.
- The embedded fonts and size declarations match 1.0.1. Heading weights are 700 for H1 and H2, 600 for H3 and H4, and 500 for H5 and H6. Emphasis stays upright. Body text against the primary background measures 10.28:1 in Dark and 7.49:1 in Light. Changing the app accent among three settings left the same 20 color values and the Files selection intact in each scheme.

### Files and navigation

- Select the note, PDF and image named Jetty. Close and reopen Files. The left edge of each nested highlight stays halfway between the nearest guide and the icon. The row keeps its rounded ends during drawer movement and after it settles. Root items keep the highlight without a mark.
- In the three-level example, the selected row has a mark on each parent guide. Check the center against the file icon, including a folder with just one child. The marks span about 40% of the row height on desktop and mobile. On desktop the tab title, close, new tab and dropdown controls shared the same vertical center.
- On both phones the existing 16 px preference at an iOS text scale of 11/12 produced 14.67 CSS px body text with a 23.17 px line height. The folded Duo heading stayed at 16.43 px. Both sides of Split View kept a 327 px writing column with line numbers on and off. Chromium and WebKit also check the fallback size, both rail positions and the unfolded layout across 78 layout frames per engine.

### Settings and themes

Compared all 19 available desktop Settings pages and the active skepvox entry in the theme browser with 1.0.1. Each scheme covered 359 rendered settings rows and 201 matching style samples. Font sizes matched across all samples. The inspected controls fit their containers and the panes had no horizontal overflow. The desktop action labels measured 13 px in 32 px buttons.

Chromium and WebKit each exercise 96 phone theme browser cases across six layouts, two schemes, four text scales and two sets of actions. The fixture attaches and removes the stylesheet on the same page. It checks the return to the original layout, the thumbnail, action hierarchy, wrapping, painted color swatch, switches and font size controls.

Stylelint reports 21 warnings and no errors. Sixteen concern scoped `:has()` selectors, three concern inline layout overrides and two flag browser support for text decoration and hanging punctuation.

### Mobile and iPhone Duo

In **Appearance → Themes → Manage**, we stopped using skepvox and uninstalled it on a portrait phone and the folded iPhone Duo. Obsidian returned to the default controls and removed the theme folder without a second prompt. **Install and use** fetched the published 1.0.1 stylesheet. We verified its checksum before loading the local build in each test vault. Both entries showed **By skepvox**.

- In Dark and Light we checked 18 Settings pages and 129 rows per phone. Each scheme covered 507 control and label measurements on the portrait phone and 505 on the folded Duo. No pane overflowed horizontally, no description overlapped its control and no control extended outside its container.
- The two installed actions previously occupied consecutive rows. They now sit together at about 168 × 44 and 99 × 44 px. The labels stayed at 11 px. The font size stepper keeps its 32 px face and both halves passed hit tests across a 47 × 44 px area on the portrait phone.
- The native color input had 2 px of horizontal padding on each side inside a 40 px square. After removing that inset, the painted diameters matched within one physical pixel on both phones. The 390 px phone layout was exercised in the browsers only.
- Review the [full device frames](./SCREENSHOTS.md) on the folded and unfolded Duo and on both sides of Split View. Browser checks cannot assess keyboard clearance during typing, thumb reach or tactile feedback. Recheck the directory download separately after publication.

## 1.0.1

### Desktop

On macOS, Obsidian 1.16.2 loaded the packaged stylesheet in an isolated local vault with no snippets or community plugins. The [desktop examples](./SCREENSHOTS.md#desktop) use the same fictional notes as these checks.

- Compared Reading with Live Preview on three notes. Jetty covered 10 pairs at widths of 680, 1152, 1440 and 1920 CSS pixels, with line numbers on and off. The set included both color schemes, 14, 16 and 20 px text, and both visible and hidden Properties. Lists and Measure each added three pairs at 14, 16 and 20 px.
- Matched the first character of repeated and unique words within the same note, in order, when both views had the same number of occurrences. Across 1,296 matched positions, the largest observed differences were 0.24 CSS pixels horizontally and 0.10 vertically. These are settled positions at the top of the test notes. They do not measure intermediate frames, active Markdown syntax, every visible word or scroll restoration.
- Separately used the app's Reading view toggle at six scroll offsets in Jetty, at 1152 × 650 and 14 px. The same heading stayed at a document coordinate of 519 CSS pixels, rounded to the nearest pixel. At offsets 0, 75 and 430 its screen position stayed fixed. At 325 and 360 it moved by 1 and 10 px in the editor. When the viewport began partway through the image at offset 190, the editor scrolled to 238. Each return to Reading restored the starting position. The theme does not control the editor's scroll restoration.
- Compared the first digit, bullet and checkbox to their guides in the nested list note. The largest measured offset was under 0.06 CSS pixels. Checked a list crossing from 99 to 100 and an unfinished child below a checked parent. The table in Measure matched between Reading and Live Preview in width to within 0.02 CSS pixels.
- Opened a [root note at the end of Files](./images/folder-states.png). Both rounded ends of its highlight were visible. The expanded empty folder used a different shape from both its closed neighbor and its expanded parent.
- Compared [Properties in Reading](./images/properties.png) with [source frontmatter in Live Preview](./images/frontmatter.png). The 12 pairs included light and dark schemes, the inline title on and off, and 14, 16 and 20 px text. The two delimiters and three fields stayed within 0.02 px horizontally and 0.10 px vertically. The app formats dates and link labels in Reading. Long values and multiline lists can use different numbers of lines. The editor also shows literal Markdown syntax in Source mode.
- Measured the first folder in the path against the start of the text in Reading and Live Preview at window widths of 680, 1024, 1152, 1440 and 1920 px. Repeated the checks at default zoom and at approximately 83% zoom. With the bundled typeface and readable line length, their horizontal positions differed by less than 0.02 px.
- Used [28 tags in one paragraph](./images/tags.png). At 14 px, the gaps measured 3.5 px across and 3.7 px down. Checked for overlap at 16 and 20 px too. The two highlights retained their colors and the final period stayed outside the green highlight. The small extension at either end is relative to the font size. Its distance from punctuation depends on the font and glyph.
- Checked 20 px icons for the upper sidebar controls and 18 px icons for the ribbon and Files actions. The Files actions start on the left. The document tabs use the native bottom corners. Reviewed both ends of the active tab with one note open and with Graph View in a second tab.
- In [Graph View](./images/graph-dark.png), the title centered at x = 773 in an 854 px pane starting at x = 346. With orphan notes hidden, 83 notes used the softened accent and nine missing notes stayed gray. Changing the accent from violet to [teal](./images/graph-teal.png) also changed the color of the line beside a quotation in the note.

### Automated checks

Run `npm run check` after following the [local setup instructions](#local-checks). The build verifies metadata, original icon paths, all 23 masks, embedded fonts, attribution and color contrast. The Chromium and WebKit fixtures block network requests.

Each engine checks 45 layout frames, six guide layouts, 24 text sizing cases and 12 tree renders. The fixtures also test the first word of a task, a heading after an invisible node, compact sizing with and without explicit font sizes, five-digit numbers, header insets, and raw and rendered field sizes. A 469 px split pane with a simulated 84 px leading rail places Reading and Live Preview at x = 124 with a 327 px column, with and without line numbers. The trailing pane keeps x = 18.

A separate tree test checks the open, closed and empty shapes, adding and removing a child, missing children containers, five combinations of cached padding and margin, and scrolling until the last item clears a simulated floating control. The test reads rendered pixels in both schemes. In a separate 1,500-folder fixture, both engines also updated the icon on each of 75 cycles of adding and removing a first child. This check exercises CSS state changes in a browser. It does not measure the speed of a vault with 1,500 folders.

The theme also checks 24 combinations of tag layout and type size in each engine. Six accents in two schemes cover the tint and contrast of folders, tags, active files, outline entries and matching links. The tag color has a contrast ratio of at least 4.5 to 1 against its regular and hover backgrounds in these cases. A missing note has a dotted underline even if its color is similar to the selected accent.

Each engine changes the accent in place across seven layouts, two schemes and four colors, including bright yellow and magenta. The 56 combinations check the computed borders of rendered quotes, nested quotes and editor markers against the softened accent. Callouts keep their own color. Separate tests cover desktop icon sizes, active tab corners, drawer clearances, folder positions and equal insets around the selected root note.

Stylelint reported 14 advisories and no errors. Three scoped `!important` rules counter inline offsets for two list indents and the Reading spacer. Nine `:has()` checks cover folder contents, adjacent list items, tag spacing, readable line length and the header spacer. Two compatibility warnings concern dotted underlines and hanging punctuation. Both engines rendered the dotted state. Engines without hanging punctuation support ignore that property.

### Device coverage

The physical checks used the native interface and an isolated local vault without snippets or community plugins. All measurements are CSS pixels before device rounding.

#### iPhone Duo

- On the unfolded screen, Reading and Live Preview started at x = 99.09 with a 646.8 px writing column. The first folder in the path lined up with the note. With Files pinned on the left, the path and note started at x = 493.5. With Backlinks pinned on the right, both started at x = 18.
- Each half of equal Split View measured 469 × 669. The writing column stayed 327 px wide with line numbers on and off. The text started at x = 124 on the left and x = 18 on the right. The gutter follows the side rail. The unfolded screen used the phone tab switcher, with one of two open notes visible at a time.
- In the pinned Files pane, the first folder moved up 26 px. Its row stayed 34 px tall. The selected root note retained a 16 px inset at each end. An open empty folder used a hollow back.
- On the folded screen, the first row of Files moved from y = 50 to 78 to clear the native vault name. The first row on the right moved from y = 76 to 32. The graph title centered at x = 191 in the space beside the rail. Checked the note path, Properties, line numbers, links and wrapped tags.
- These checks took place during development. The final 3 px change to the horizontal position of the folder icons on phones with a rail and the change to quote color were checked in the browser fixtures. We did not reconnect the Duo for those changes.

#### Mobile

- Used Obsidian 1.16.2 build 436 on iOS 27.3 in portrait (393 × 852) and both landscape orientations (852 × 393). In portrait the path, heading and banner started at x = 40. The banner measured 313 px across. In landscape it measured 654 px with 99 px on each side. Reading and Live Preview gave the same measurements.
- In all three positions the folder icons lined up with the start of the vault name to within one physical pixel. In landscape the first folder row began at y = 74 below the vault switcher. The selected root note retained a 16 px inset at both ends in light and dark mode.
- With the inline title enabled, compared Properties and source frontmatter in both views. The five short metadata lines aligned within 0.1 px vertically. Reading formatted the date and displayed the link label. The editor preserved the stored characters.
- The 28 tags wrapped to 11 lines in the centered portrait column and five in landscape. The gaps measured about 2.8 px in each direction. Checked the two drawers, Graph View and switching between two open notes in the phone tab switcher.

## 1.0.0

The [phone gallery](./SCREENSHOTS.md#iphone-duo) and original list comparisons show version 1.0.0. The following measurements describe that build.

### Physical iPhone Duo

Tested Obsidian 1.16.2 build 436 on iOS 27.4 with the native interface, no enabled snippets and no community plugins. An isolated local vault held the same note and release files as the desktop test. Both theme files matched the release before and after testing.

- **Color and layout.** Switched Dark → Light → Dark in Reading and Live Preview on the folded screen, the unfolded screen and each side of Split View. In all eight sequences the paper and ink changed. Text bounds, task positions, scroll offset and editor cursor were stable within each sequence. The notes had no horizontal overflow.
- **Rail and line numbers.** Each split pane was 469 × 669 CSS pixels with an 84 px rail. The writing column stayed 327 px wide on the left, on the right and back on the left. When editing on the left, the first character moved from x = 96 to x = 124 with numbers enabled. On the right the text stayed at x = 18 and the numbers appeared after the text. The folded screen was 466 × 678 with a 324 px column. The unfolded screen was 951 × 669 with a 646.8 px column for this font setting. The native ellipsis remained visible on both sides. No extra reading or editing button was added.
- **Tasks and lists.** The phone applied its own text scale. A 16 px base setting produced 14.67 CSS px for paragraphs, tags, checked and unchecked tasks, nested tasks, bullets and numbered items. At base sizes 14 and 20 on the front screen, both views scaled the paragraph and task text together to 12.83 and 18.33 px. Across 16 list comparisons, the largest distance from a guide axis to the measured center of the first bullet, digit or checkbox was below 0.01 CSS px. These are layout measurements before pixel rounding.
- **Drawers.** Both drawers opened on each side of the split. With Files pinned on the unfolded display the text column was 333.5 px wide. With Backlinks pinned it was 417.5 px. Nine folder fills changed together from violet to the selected teal. The three Jetty labels kept their alignment and distinct symbols. A long tree can scroll behind the floating Files control. Closing one unrelated branch kept the selected row in view for the photographs.
- **Images.** Whole-screen captures from the wired phone include the native rail and, for Split View, both apps and the divider. The supplied frames are 1398 × 2034 on the front and 2034 × 1432 unfolded. Those are the dimensions delivered by the capture stream. The gallery preserves them without upscaling. Separate measurements inside Obsidian supplied the CSS dimensions above.

## Installed desktop app

Tested on macOS with Obsidian 1.16.2 and installer 1.16.2 in a separate vault with no community plugins or snippets. The installed manifest and stylesheet matched the local build byte for byte.

- **Scheme switching.** Through Obsidian's own base-scheme setting, run Dark → Light → Dark with teal and again with blue. Repeat in Reading and Live Preview. All 12 recorded frames showed the expected paper color. The selected accent, open file, text bounds, task markers, scroll position, extension symbols and editor caret remained stable within each sequence. The app may round an accent to whole HSL components. Folders follow that resolved value.
- **Widths.** Checked desktop viewports of 680, 1152, 1440 and 1920 CSS pixels with 240 or 300 px sidebars. Tested text sizes of 14, 16 and 20 px with line numbers on and off. Across ten matched pairs the measured reading and editing widths differed by at most 0.1 px. These comparisons use the sample note and its installed fonts.
- **Text size.** For two notes, compared Reading and Live Preview in both palettes at 14, 16 and 20 px. Across 24 cases, the computed sizes of ordinary text, checked and unchecked tasks and nested tasks matched the body setting. The examples also cover bullets, numbered lists, tags, code and table cells. Headings and interface controls retain their own sizes.
- **Nested lists.** Compared markers and guide positions in both views at 14, 16 and 20 px with indentation settings of 2, 4 and 8. The first bullet, digit and checkbox use a common center. At 16 px it sits 8 px from the text column's leading edge and the first word starts at 24 px. At 20 px these distances become 10 and 30 px. Turning off indentation guides removed the lines. Check a wrapped parent and an unchecked child in [Dark](./images/lists.png) or [Light](./images/lists-light.png). Reading is on the left. The right side shows Live Preview with line numbers.
- **Surfaces.** Opened a note, PDF, PNG, Canvas and Base in both modes. Checked scheme changes with Files, Search, Bookmarks and Backlinks visible. These are visual smoke tests. They do not establish feature or plugin compatibility.
- **Captures.** The desktop PNGs are 2× renders of the running app's content at a 1440 × 960 CSS viewport, captured through the app's developer protocol. The thumbnail uses a separate 1024 × 576 viewport. No operating system window frame is included. The list comparisons join two crops at original resolution.

## Original browser checks

The tests for 1.0.0 verified the installation metadata, deterministic build, embedded fonts, icon outlines, included notices, contrast of selected color pairs, separation of palettes from geometry, and print colors.

The layout tests use a small HTML fixture with the desktop and mobile structures relevant to the selectors. Per engine, 42 layout frames include narrow phones, a folded viewport, unfolded layouts, a pinned drawer, and swaps between 469 × 669 panes. With a simulated 84 px side rail, 16 px text and 18 px margins, the text column stays 327 px wide on either side even when a lone trailing pane loses its rail marker. The fixture also checks a split with two groups. The CSS reads Obsidian's safe-area variables and never hard-codes the rail width.

Each engine compares 12 text samples with a reference paragraph in 24 combinations of color scheme, font size and desktop or phone layout. The phone fixture includes 150% and 200% scaling. Each engine also checks the guide pixels on six wrapped list layouts and 12 tree renders with different accents. The tree test exercises numbered folders, mixed-case suffixes, cached row padding, README exceptions and a file named `Jetty.PDF.md`. The browser test blocks and records network attempts. No requests are expected.

The Obsidian Stylelint configuration reports three advisory warnings. The editor sets `text-indent` and `padding-inline-start` inline. In the sample the native offsets were 35 and 66 px for two rows that needed 24 and 48 px. Two scoped `!important` declarations keep the continuation lines aligned. One adjacent-sibling `:has()` check joins a wrapped parent to a child only when Obsidian provides an indentation guide. Removing that check would leave a gap or draw lines with guides disabled. The rules apply to list rows in Live Preview, leaving raw Source mode alone.

## Limits and follow-up

The automated checks switch editor modes through Obsidian. They do not verify touch gestures, typing, undo, keyboard dismissal, New Tab, folding a list or reaching the final rows of long drawers. Native controls disabled, expanded Live Activities and third-party keyboards remain outside this run.

Other operating systems, assistive technology, older installers, theme interactions with plugins and the system-wide automatic scheme transition have not been certified. Automated contrast checks are limited to the tested pairs. No broad accessibility or comparative reading-speed claim is made.

## Local checks

Use the Node version in [`.nvmrc`](../.nvmrc). From the repository root, install dependencies and run the checks.

```sh
npm ci --ignore-scripts
npx --no-install playwright-core install chromium webkit
npm run check
```

Edit the [palette](../src/palette.css), [file tree](../src/tree.css), [note styles](../src/notes.css), [Bases views](../src/bases.css), [Settings and theme browser](../src/settings.css), [desktop controls](../src/desktop.css) or [mobile layout](../src/mobile.css) and run `npm run build` to regenerate `theme.css`. Set `SKEPVOX_CHROMIUM` and `SKEPVOX_WEBKIT` to use existing browser executables. Run `npm run package` to prepare the two release files.

The gallery tests check the order of the [README](../README.md), descriptive alternative text, local links, full device frames, missing images and PNG metadata. Each desktop comparison has a matching close view. The browser tests also open a synthetic nested Workshop tree with empty and populated folders, a long folder name and 240 readings. They check four layouts in each engine for indentation, icon alignment, horizontal overflow and access to the last row.

### Tide Atlas after the move

Tide Atlas now contains 477 files, including 448 Markdown notes. The original desktop checks opened one example from each of the 18 native sections, the Workshop index, the survey hub, a six-node Canvas, three Bases and a PDF. The table of stations showed 12 records. The survey hub resolved 77 links and kept eight deliberately missing destinations. The file tree still distinguishes a closed folder from an open empty one.

In 15 comparisons of Reading view and Live Preview, the largest observed difference at selected text positions was 0.2421875 CSS px. The checks used Jetty, Lists and Measure, including 14, 16 and 20 px text and a narrow window. They measure matched words after layout settles.

The 29 December desktop comparison matched all 477 files and 68 folders on the 15 Pro. The Duo comparison used the 27 December inventory of 473 files and the four additional file digests collected over USB on 29 December. To repeat the check, collect a fresh read-only inventory from each phone over USB and keep both outside this repository. From the repository root run the following command.

```sh
npm run test:atlas -- "/path/to/Tide Atlas" mobile.json duo.json
```

Each JSON inventory includes `device` (`mobile` or `duo`), `observed` (an ISO timestamp), `directories` (an array of folder paths) and `files` (a map of paths to lowercase SHA-256 digests of the complete file bytes, including attachments). Use NFC-normalized paths relative to the vault with forward slashes. Skip hidden paths, including settings, trash and local backups.

The comparison reads the current desktop content. It rejects missing or mislabeled inventories and reports missing, extra or changed paths. It does not transfer files. Repeat both phone inventories after changes. The portable tests in `npm run check` exercise this comparison with temporary examples, including a same-length edit and a new file.
