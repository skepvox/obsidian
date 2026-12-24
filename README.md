![The tide at Lantern Point in dark mode. The file tree, a lighthouse illustration, highlighted text and a checklist share one desktop window.](./docs/images/reading-dark.png)

# skepvox

skepvox is a reading theme for [Obsidian](https://obsidian.md/) on desktop and mobile. Switch from violet-black to pale paper without losing your place. Pick out the right file even when a note, a PDF and an image share a name. On iPhone Duo, move your note across Split View and keep the same writing width.

[Get skepvox](https://community.obsidian.md/themes/skepvox) · [Full gallery](./docs/SCREENSHOTS.md) · [Release notes](./CHANGELOG.md)

- [Installation](#installation) · [Settings](#settings) · [Screenshots](#screenshots)
- [iPhone Duo](#iphone-duo) · [Reading and writing](#reading-and-writing) · [Graph View](#graph-view)
- [Folders and file icons](#folders-and-file-icons) · [Properties](#properties) · [Tags and highlights](#tags-and-highlights) · [Lists and tasks](#lists-and-tasks)
- [Troubleshooting](#troubleshooting) · [Development](#development) · [Credits and license](#credits-and-license)

## Installation

Requires **Obsidian 1.16.2 or later**. Both color schemes, the fonts and the file icons come with the theme. It works offline without plugins or CSS snippets.

1. Open **Settings → Appearance → Themes → Manage**.
2. Search for **skepvox** and select **Install and use**.
3. Open a familiar note and try **Light** and **Dark** under **Appearance → Base color scheme**.

**Updates.** Go to **Settings → Appearance → Current community themes → Check for updates**. To return to the default theme, open skepvox in the [theme manager](https://obsidian.md/help/themes) and select **Stop using this theme**.

**Manual installation.** Download `manifest.json` and `theme.css` from the same [GitHub release](https://github.com/skepvox/obsidian/releases/latest). Put both files in `.obsidian/themes/skepvox/` inside your vault, then select **skepvox** in Appearance. Back up any local edits before replacing an existing copy.

## iPhone Duo

The screenshots follow *Jetty*, a note in *Tide Atlas*, a fictional coastal field notebook. The lighthouse illustration belongs to the note.

On the [front screen](./docs/images/duo/front-reading-dark.png), use the three dots on the side rail to switch between reading and editing. Unfold the phone for a [full page](./docs/images/duo/wide-reading-light.png), pin [Files](./docs/images/duo/wide-tree-light.png) beside the note, or open [Backlinks](./docs/images/duo/wide-backlinks-light.png) to see which notes refer to it.

![Unfolded iPhone Duo in light mode. The selected Jetty note is visible above the Files button, with the note open on the right.](./docs/images/duo/wide-tree-light.png)

### Split View

Keep a reference open beside your draft. With Obsidian [on the left](./docs/images/duo/left-numbered-dark.png), line numbers sit to the left of the text. Move it [to the right](./docs/images/duo/right-numbered-dark.png) and the numbers move to the right edge, beside the rail.

![The complete Split View display. Safari shows a sunset on the left. Obsidian shows Jetty with line numbers along the outside edge on the right.](./docs/images/duo/right-numbered-dark.png)

In the [device test](./docs/TESTING.md#device-coverage), the writing column measured **327 CSS pixels** on both sides of an equal split. Compare the same layout without numbers on the [left](./docs/images/duo/left-plain-dark.png) and [right](./docs/images/duo/right-plain-dark.png).

## Reading and writing

Find *a seam of silver* in the [dark reading view](./docs/images/reading-dark.png). In light mode the highlight changes from amber to pale gold. The words stay on the same line.

![Jetty on pale paper with teal folders. The highlighted phrase, North Steps link and return walk checklist match the dark reading view.](./docs/images/reading-teal.png)

[Dark with violet folders](./docs/images/reading-dark.png) · [Light with violet folders](./docs/images/reading-light.png) · [Light with teal folders](./docs/images/reading-teal.png)

[Reading view and Live Preview](https://obsidian.md/help/edit-and-read) share a text column. On desktop, turn on **Readable line length** to limit the column to roughly 78 monospaced characters. Wide tables and code blocks scroll horizontally within the note.

[JetBrains Mono](https://www.jetbrains.com/lp/mono/) is bundled in four weights. Headings use color and weight to mark sections. Links to existing notes use a softened version of your accent. A dotted gray underline marks a note that does not exist yet. External links stay underlined. The fine line beside a quotation follows the same softened accent as links to existing notes. Callouts keep their own colors.

## Folders and file icons

Under **Walks → Lantern Point**, three files are named *Jetty*. Look for the Markdown **M**, the red PDF symbol and the purple image icon. The selected note uses the same soft background as inline tags. A separate focus outline appears during keyboard navigation.

![Detail from the Files drawer. The open Sources folder contains Markdown, Excel, CSV and JSON files. Three Jetty entries line up under Lantern Point.](./docs/images/files-detail.png)

Folders use a muted shade of your chosen accent. Compare [violet](./docs/images/reading-light.png) with [teal](./docs/images/reading-teal.png). The green Excel **X** beside *Crossings* keeps its color.

Expand a folder to see its contents. A filled back means it contains items. An outlined back with the page showing through means it is empty. Under **Workshop**, compare the closed **001 Samples** folder with the expanded **002 Empty** folder. At the bottom of the tree, the highlight around **Index** stays inside the pane.

![A desktop Files pane with a filled open Workshop folder, a closed folder and an expanded empty folder. The selected root note has two rounded ends.](./docs/images/folder-states.png)

In the [file explorer](https://obsidian.md/help/plugins/file-explorer), skepvox assigns icons to [72 file extensions](./src/icons.mjs) across 16 groups. These include Markdown, PDF, Excel, CSV, Word, images, audio, video, code, Canvas and Bases. A file named `README.md` gets a book icon. The final extension decides the icon regardless of capitalization, so `Jetty.PDF.md` is a note.

## Properties

Choose **Settings → Editor → Properties in document → Source** to see YAML while editing. Compare [Jetty in Reading view](./docs/images/properties.png) with [the same note in Live Preview](./docs/images/frontmatter.png). The title, five lines of metadata and first heading line up. Reading uses your local date format and shows the link label. The editor shows the stored date and link syntax.

Choose **Visible** for editable fields in both views. The top divider folds the fields, and the bottom divider gives access to **Add property**. **Hidden** leaves the metadata out of the way. You can use any of these settings with **Show inline title** on or off.

## Tags and highlights

The tags below wrap with a similar gap between neighbors and between rows. A little space at each end of a highlight keeps the color away from adjacent punctuation. The green highlight ends before the period.

![Five rows of tags below two highlights. North Steps links to an existing note. West Reef has a dotted underline because it is missing.](./docs/images/tags.png)

## Graph View

Follow the links out from *Coast survey hub* in the [graph](https://obsidian.md/help/plugins/graph). A colored node leads to a note you can open. A gray node marks a note you have linked to but have yet to write. Turn off **Existing files only** under **Filters** to see both.

![A network of survey notes in dark mode. Violet nodes represent existing notes and gray nodes mark missing ones.](./docs/images/graph-dark.png)

Compare the [light graph with a teal accent](./docs/images/graph-teal.png). The missing notes stay gray.

## Lists and tasks

Task text stays the same size as the surrounding paragraphs, bullets and numbered items. When a task wraps, its second line starts under the first word. Each vertical guide lines up with the center of the bullet, number or checkbox above it.

![Reading view on the left and Live Preview on the right. Nested bullets, numbers and tasks have aligned guides. The checked parent spans two lines.](./docs/images/lists.png)

Compare the checklist in [dark](./docs/images/lists.png) and [light](./docs/images/lists-light.png). Checking off the walk strikes through both lines of that task. The reminder to log the first marker stays readable beneath it.

## Settings

Use [Obsidian's settings](https://obsidian.md/help/settings) to adjust skepvox in each vault.

- **Appearance → Base color scheme** selects Light, Dark or Adapt to system.
- **Appearance → Accent color** tints folders, tags, quote lines, links and graph nodes. Active rows use the tag background. Matching links in Backlinks get a slightly stronger tint and heavier text.
- **Appearance → Font size** scales prose and tasks together. For the compact layout shown here, try **14 px** on desktop or **15 px** on a phone with a side rail. Obsidian can supply its own starting value. Your chosen size takes precedence. You can also set the interface, text and monospace fonts separately.
- **Zoom out** in the desktop command palette makes the whole interface smaller, including the file tree and toolbar. For a compact view with 16 px text, try two steps down from the default zoom on macOS. The theme leaves your zoom setting alone.
- **Editor → Readable line length** limits the width of long lines.
- **Editor → Show line numbers** toggles the numbers in the editor.
- **Editor → Show indentation guides** toggles the vertical lines in nested lists.

The theme also responds to system preferences for more contrast and reduced motion. Print styles use dark text on white paper in either scheme.

## Screenshots

Open any image at full size. **Editing** shows Live Preview with line numbers off. **Numbered** shows the same view with them on. The [comparison gallery](./docs/SCREENSHOTS.md) groups matching pairs by screen and mode. Desktop note captures show 1.0.1. The original Duo, Files detail and list comparisons show 1.0.0, before the changes to folder colors, spacing and selection.

### Desktop

- **Dark** · [Reading](./docs/images/reading-dark.png) · [Editing](./docs/images/editing-plain-dark.png) · [Numbered](./docs/images/editing-dark.png) · [Lists](./docs/images/lists.png)
- **Light** · [Reading](./docs/images/reading-light.png) · [Editing](./docs/images/editing-plain-light.png) · [Numbered](./docs/images/editing-light.png) · [Lists](./docs/images/lists-light.png)
- [Teal accent](./docs/images/reading-teal.png) · [Folder states](./docs/images/folder-states.png) · [Theme thumbnail](./screenshot.png)
- [Graph in dark mode](./docs/images/graph-dark.png) · [Graph in light mode](./docs/images/graph-teal.png)

### Duo front screen

- **Dark** · [Reading](./docs/images/duo/front-reading-dark.png) · [Editing](./docs/images/duo/front-plain-dark.png) · [Numbered](./docs/images/duo/front-numbered-dark.png) · [Files](./docs/images/duo/front-files-dark.png) · [Backlinks](./docs/images/duo/front-backlinks-dark.png)
- **Light** · [Reading](./docs/images/duo/front-reading-light.png) · [Editing](./docs/images/duo/front-plain-light.png) · [Numbered](./docs/images/duo/front-numbered-light.png) · [Files](./docs/images/duo/front-files-light.png) · [Backlinks](./docs/images/duo/front-backlinks-light.png)

### Duo unfolded

- **Dark** · [Reading](./docs/images/duo/wide-reading-dark.png) · [Editing](./docs/images/duo/wide-plain-dark.png) · [Numbered](./docs/images/duo/wide-numbered-dark.png) · [Backlinks](./docs/images/duo/wide-backlinks-dark.png)
- **Light** · [Reading](./docs/images/duo/wide-reading-light.png) · [Editing](./docs/images/duo/wide-plain-light.png) · [Numbered](./docs/images/duo/wide-numbered-light.png) · [Backlinks](./docs/images/duo/wide-backlinks-light.png)

### Duo with Files pinned

- **Dark** · [Reading](./docs/images/duo/wide-tree-dark.png) · [Editing](./docs/images/duo/wide-tree-plain-dark.png) · [Numbered](./docs/images/duo/wide-tree-numbered-dark.png)
- **Light** · [Reading](./docs/images/duo/wide-tree-light.png) · [Editing](./docs/images/duo/wide-tree-plain-light.png) · [Numbered](./docs/images/duo/wide-tree-numbered-light.png)
- [Teal accent](./docs/images/duo/wide-tree-teal-light.png) · [File tree detail](./docs/images/files-detail.png)

### Split View with Obsidian on the left

- **Dark** · [Reading](./docs/images/duo/left-reading-dark.png) · [Editing](./docs/images/duo/left-plain-dark.png) · [Numbered](./docs/images/duo/left-numbered-dark.png)
- **Light** · [Reading](./docs/images/duo/left-reading-light.png) · [Editing](./docs/images/duo/left-plain-light.png) · [Numbered](./docs/images/duo/left-numbered-light.png)

### Split View with Obsidian on the right

- **Dark** · [Reading](./docs/images/duo/right-reading-dark.png) · [Editing](./docs/images/duo/right-plain-dark.png) · [Numbered](./docs/images/duo/right-numbered-dark.png)
- **Light** · [Reading](./docs/images/duo/right-reading-light.png) · [Editing](./docs/images/duo/right-plain-light.png) · [Numbered](./docs/images/duo/right-numbered-light.png)

## Troubleshooting

**Why is a spreadsheet missing from Files?** Enable **Settings → Files and links → Show all file types**. Obsidian can then list and link to the file. You still need a compatible app to open it.

**How do I see a file behind the floating Files button?** On iPhone Duo, a long tree can scroll beneath the button. Scroll to the end of the list. The floating layout reserves extra space below the last row.

**Why does my note look different?** The desktop note captures use the bundled fonts at 14 px with violet or teal accents. The original phone captures use a 16 px base before system scaling. Check your font overrides and try the same note with CSS snippets disabled. To see the list alignment shown here, choose Reading view or Live Preview.

[Report a problem](https://github.com/skepvox/obsidian/issues/new) with your Obsidian and installer versions, platform, color scheme, text size and view. For a foldable, include the screen position, rail side and open drawers. Use a fictional example and remove private details from screenshots.

## Development

Use the Node version in [`.nvmrc`](./.nvmrc). From the repository root, install dependencies and run the checks.

```sh
npm ci --ignore-scripts
npx --no-install playwright-core install chromium webkit
npm run check
```

Edit the [palette](./src/palette.css), [file tree](./src/tree.css), [note styles](./src/notes.css), [desktop controls](./src/desktop.css) or [mobile layout](./src/mobile.css) and run `npm run build` to regenerate `theme.css`. Set `SKEPVOX_CHROMIUM` and `SKEPVOX_WEBKIT` to use existing browser executables. Run `npm run package` to prepare the two release files.

[Desktop and device tests](./docs/TESTING.md) · [Release procedure](./docs/RELEASE.md) · [Open issues](https://github.com/skepvox/obsidian/issues)

## Credits and license

Created by [Thiago Oliveira](https://community.obsidian.md/users/skepvox). The theme code and lighthouse illustration are available under the [MIT license](./LICENSE). [JetBrains Mono and the file symbols](./THIRD-PARTY-NOTICES.md) retain their own licenses. The [sunset photograph](./THIRD-PARTY-NOTICES.md#split-view-photograph) appears in Safari and belongs to the maintainer.

[Back to top](#skepvox)
