# Working on the skepvox Obsidian theme

This repository contains the standalone desktop and mobile theme. Keep it usable offline and independent of any particular vault, plugin or CSS snippet.

## Edit the source

- Make style changes in `src/`. Run `npm run build` to regenerate the tracked `theme.css` and review the generated diff alongside the source changes.
- Keep bundled fonts, icons, checksums and [third-party notices](./THIRD-PARTY-NOTICES.md) in sync when changing assets.
- Preserve the user's font size and accent choices. For layout changes, compare Reading view and Live Preview in both light and dark modes, including narrow mobile panes.

## Verify changes

- Use the Node version in [`.nvmrc`](./.nvmrc). Follow [Local checks](./docs/TESTING.md#local-checks) to install dependencies and the Chromium and WebKit browsers.
- For theme changes, run `npm run check` from the repository root. It rebuilds the stylesheet, runs Stylelint and executes the Node and browser tests. To verify the tracked stylesheet without rewriting it, run `node scripts/build.mjs --check`.
- For documentation changes, check relative links and run `npm test`. Follow the [screenshot guide](./docs/SCREENSHOTS.md) for gallery updates. Keep private notes, vault settings, device identifiers and raw captures out of Git.
- Report browser fixtures and checks performed on physical devices separately. Record any skipped checks when updating [test coverage](./docs/TESTING.md).

## Releases

Follow the [release procedure](./docs/RELEASE.md) when a release is requested. The two release attachments are `manifest.json` and `theme.css`. Keep version changes, tags and directory submissions separate from routine documentation updates.
