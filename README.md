# skepvox

Read a long note on violet-black or pale paper. Keep your place when you change the color scheme. In Files, your accent fills the folders and the symbols distinguish a note from a PDF, image or spreadsheet with the same name. On iPhone Duo, move the note across the split and keep the same writing width.

![Dark reading view. An illustrated field note sits beside the expanded file tree and three files named Jetty.](./docs/images/reading-dark.png)

[Read in Light](./docs/images/reading-light.png) · [Change the folder accent](./docs/images/reading-teal.png) · [Compare line numbers](./docs/SCREENSHOTS.md#desktop) · [See iPhone Duo](./docs/SCREENSHOTS.md#iphone-duo)

## On iPhone Duo

![Light mode on the unfolded Duo. Files is pinned beside the note, with the selected Markdown file above the floating Files control.](./docs/images/duo/wide-tree-light.png)

Open Files on the unfolded screen. Look under Lantern Point for three files called Jetty. One is a PDF, one is an image and the selected one is the note. [Switch to Dark](./docs/images/duo/wide-tree-dark.png) or [change just the folder color](./docs/images/duo/wide-tree-teal-light.png).

Use the three dots on the native side rail to switch between reading and editing. In Split View, line numbers follow the outside edge of the note when you swap sides. Compare the [left pane](./docs/images/duo/left-numbered-dark.png), [right pane](./docs/images/duo/right-numbered-dark.png) and [folded front](./docs/images/duo/front-numbered-dark.png). The [full gallery](./docs/SCREENSHOTS.md) includes the same views with numbers off.

## Read and edit

- **One installation.** Choose Dark or Light in Settings → Appearance → Base color scheme. Both use the same type sizes, panel dimensions and text column.
- **Offline typography.** Four weights of JetBrains Mono are embedded. Choose your own interface, text and monospace fonts in Appearance. The editor's font size and readable line length settings still apply.
- **A consistent file tree.** Choose an accent in Appearance. Every folder, including numbered ones, follows it. The dark or light outline keeps the shape visible when a fill blends into the row. File symbols use their own colors, shapes and native extension badges. Enable Show all file types to see unsupported extensions. An icon does not add a viewer.
- **Nested lists.** Paragraphs, bullets, numbered lists and tasks share your chosen text size. Follow the guide from a bullet, number or checkbox through wrapped lines. A checked parent leaves its unfinished children readable. The editor keeps the native controls for folding, checking and editing.

![Light reading view with the same heading, illustration, links, tasks and folder hierarchy.](./docs/images/reading-light.png)

Compare Reading and Live Preview on nested lists in [Dark](./docs/images/lists.png) and [Light](./docs/images/lists-light.png).

The screenshots use Tide Atlas, a fictional coastal field notebook. The illustration belongs to the example note. The theme does not add art to your notes.

## Install from GitHub

This independent community theme supports Obsidian 1.16.2 or later. It has no plugin, snippet, external font or network dependency. See the [test results](./docs/TESTING.md) for device coverage.

1. Download `manifest.json` and `theme.css` from the same [GitHub release](https://github.com/skepvox/obsidian/releases/latest).
2. In your vault, create `.obsidian/themes/skepvox/` and put both files in that folder. If you already have a local theme there, back it up before replacing its files.
3. Choose **skepvox** in Settings → Appearance → Themes. Change the base color scheme and the accent independently.
4. To switch back, choose Default. No notes or files need to change.

## Build and verify

Use the Node version in `.nvmrc`. From the project root run the following commands.

```sh
npm ci --ignore-scripts
npm run build
npm run lint
npm test
npx --no-install playwright-core install chromium webkit
npm run test:browser
```

After browser installation, `npm run check` runs the full suite. Existing browser executables can be supplied through `SKEPVOX_CHROMIUM` and `SKEPVOX_WEBKIT`. The build only reads the repository. Edit the files in `src/`, then regenerate `theme.css`. Run `npm run package` to prepare the two local release attachments. See [Testing](./docs/TESTING.md) for the scoped editor overrides and the limits of simulation.

## Support and credits

Report a reproducible issue with your Obsidian and installer versions, platform, color scheme, view, text size and the smallest fictional example that shows the problem. For a foldable, include the screen position, side of the rail and drawer state. Remove private information from captures.

Original code and the lighthouse illustration are covered by the [MIT license](./LICENSE). See [credits and terms](./THIRD-PARTY-NOTICES.md) for JetBrains Mono, the file symbols and the photograph visible in Split View. This project is independent of Obsidian.
