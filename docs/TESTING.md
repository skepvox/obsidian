# Testing skepvox

## 1.0.1

### Desktop

On macOS, Obsidian 1.16.2 loaded the packaged stylesheet in an isolated local vault with no snippets or community plugins. The [desktop examples](./SCREENSHOTS.md#desktop) use the same fictional notes as these checks.

- Compared Reading with Live Preview on three notes. Jetty covered 10 pairs at widths of 680, 1152, 1440 and 1920 CSS pixels, with line numbers on and off. The set included both color schemes, 14, 16 and 20 px text, and both visible and hidden Properties. Lists and Measure each added three pairs at 14, 16 and 20 px.
- Matched the first character of repeated and unique words within the same note, in order, when both views had the same number of occurrences. Across 1,296 matched positions, the largest observed differences were 0.24 CSS pixels horizontally and 0.10 vertically. These are settled positions at the top of the test notes. They do not measure intermediate frames, active Markdown syntax, every visible word or scroll restoration.
- Separately used the app's Reading view toggle at six scroll offsets in Jetty, at 1152 × 650 and 14 px. The same heading stayed at a document coordinate of 519 CSS pixels, rounded to the nearest pixel. At offsets 0, 75 and 430 its screen position stayed fixed. At 325 and 360 it moved by 1 and 10 px in the editor. When the viewport began partway through the image at offset 190, the editor scrolled to 238. Each return to Reading restored the starting position. The theme does not control the editor's scroll restoration.
- Compared the first digit, bullet and checkbox to their guides in the nested list note. The largest measured offset was under 0.06 CSS pixels. Checked a list crossing from 99 to 100 and an unfinished child below a checked parent. The table in Measure matched between Reading and Live Preview in width to within 0.02 CSS pixels.
- Opened a [root note at the end of Files](./images/folder-states.png). Both rounded ends of its highlight were visible. The expanded empty folder used a different shape from both its closed neighbor and its expanded parent.
- Checked [editable fields](./images/properties.png) and [YAML](./images/frontmatter.png) with the inline title visible. The title, date, list of aliases and property controls are examples. The form can take a different amount of space from its YAML source.

### Automated checks

Run `npm run check` with the [development setup](../README.md#development). The build verifies metadata, original icon paths, all 23 masks, embedded fonts, attribution and color contrast. The Chromium and WebKit fixtures block network requests.

Each engine checks 42 layout frames, six guide layouts, 24 text sizing cases and 12 tree renders. The fixtures also test the first word of a task, a heading after an invisible node, compact sizing with and without explicit font sizes, five-digit numbers, header insets, and raw and rendered field sizes. A 469 px split pane with a simulated 84 px leading rail places Reading and Live Preview at x = 124 with a 327 px column, with and without line numbers. The trailing pane keeps x = 18.

A separate tree test checks the open, closed and empty shapes, adding and removing a child, missing children containers, five combinations of cached padding and margin, and scrolling until the last item clears a simulated floating control. The test reads rendered pixels in both schemes. In a separate 1,500-folder fixture, both engines also updated the icon on each of 75 cycles of adding and removing a first child. This check exercises CSS state changes in a browser. It does not measure the speed of a vault with 1,500 folders.

The stylesheet has eight advisory warnings from the Obsidian Stylelint configuration. Three scoped `!important` rules counter inline offsets for two list indents and the Reading spacer. Four local `:has()` checks cover direct folder contents, the next indented list item and the adjacent header. The remaining advisory concerns `hanging-punctuation`. WebKit can disable hanging punctuation, and engines without the property ignore it.

### Device coverage

The phone results below describe 1.0.0. Simulated panes cannot establish how the native toolbar, keyboard, picker or gestures behave on a physical phone.

## 1.0.0

The [phone gallery](./SCREENSHOTS.md#iphone-duo) and original list comparisons show version 1.0.0. The following measurements describe that build.

## Physical iPhone Duo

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
