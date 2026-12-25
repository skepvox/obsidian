# Release procedure

## Candidate

Use `npm ci --ignore-scripts` in a clean copy. Build twice with `npm run build` and compare each output with root `theme.css`. Install the browser engines once and run `npm run check`. Inspect all warnings. Confirm the app, images and attachments all describe the same version. See [Testing](./TESTING.md).

Run `npm run package` to copy only `manifest.json` and `theme.css` to the versioned directory under `dist/`. Compare both digests to the files tested on desktop and phone. No build step creates a release or uploads any data.

## Before publication

1. Complete the device checks, including the [Tide Atlas file comparison](./TESTING.md#tide-atlas-after-the-move). Rebuild and repeat affected checks and screenshots after any CSS change. Update the coverage notes and remove candidate language only after verification.
2. Review the complete file list, third-party notices, root license, README links, change log and manifest. Keep test vaults, device identifiers, raw captures and private data out of the repository.
3. Use the 512 × 288 root `screenshot.png` for the store preview. Review every exported image at its final size. Follow the [capture order](./SCREENSHOTS.md). Embed each phone frame intact, including both halves and the divider in Split View. Add the full desktop window before the individual panes and comparisons. The [optional gallery](https://docs.obsidian.md/community-directory/manage-entry) takes up to five desktop images at 1200 × 800 and five mobile images at 900 × 1600, each up to 5 MB in PNG, JPEG or WebP. Fit each phone frame intact. Keep all detail crops on desktop. Check the README at phone width without zooming and replace provisional images before publication.
4. Recheck the theme name and rights, including existing uses of the name. Review [developer policies](https://docs.obsidian.md/community-directory/developer-policies). Obtain the maintainer's approval for the exact public files, captures and listing copy.

## GitHub and Community

1. Publish the approved source as a public GitHub repository. Ensure the root manifest on the default branch matches `versions.json` and the intended tag.
2. Create a GitHub release with the exact version as the tag, such as `1.0.0`. Attach the two files separately. Verify both using a fresh unauthenticated download. Check a clean installation.
3. Follow [Submit your theme](https://docs.obsidian.md/Themes/App%20themes/Submit%20your%20theme). The maintainer signs in at [Obsidian Community](https://community.obsidian.md/) and links GitHub. Add the theme under the correct owner. Supply the repository, both supported modes and screenshot path. Check the permanent display name and review all owner commitments before submitting.
4. Review the build, asset and source checks. Fix blocking issues in a higher version, update compatibility metadata and create a matching release. Use the [directory review tools](https://docs.obsidian.md/community-directory/manage-entry) to recheck. Once approved, publish the entry and verify installation from the in-app directory on desktop and mobile.
5. Keep support open and repeat the relevant regressions for Obsidian updates. For later versions publish matching GitHub releases. Only the initial version needs a new listing submission.
