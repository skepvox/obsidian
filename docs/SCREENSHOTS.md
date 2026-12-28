# Screenshot notes

The [README](../README.md) follows *Jetty*, a fictional field note in Tide Atlas. Its 70 images show skepvox 1.0.5. The phones retain the full screen and native controls. Only the desktop examples include close-ups.

The [directory thumbnail](../screenshot.png) uses the opening Dark capture of the unfolded Duo. Scale the original proportionally to 518 pixels wide. Take the top center 512 × 288 pixels to keep the vault name, selected note, lighthouse and rail in view. Keep the full 2034 × 1432 image in the README.

## iPhone Duo

[Start with the Duo](../README.md#iphone-duo). The opening image shows Files pinned beside the Jetty note on the unfolded display. The 37 wired captures include 10 front screen views at 1398 × 2034 pixels and 27 unfolded views at 2034 × 1432. The second pinned example uses Lists to show three folder marks and nested list guides together. Both sides of Split View retain the [iOS wallpaper and dock](../THIRD-PARTY-NOTICES.md#split-view-screenshots).

For the folded Duo, [check the blend at the drawer edge](./TESTING.md#mobile-drawer-blur) in both front screen views, Files and Backlinks. Keep the rail and rounded corners in the frame.

## Mobile

[Continue in portrait](../README.md#mobile). Each of the ten images is 1180 × 2556 pixels. Files opens the section in Dark and Light with the same folders expanded and Jetty selected. Reading, Live Preview, Backlinks and Graph View follow in pairs. On the iPhone 15 Pro, let each drawer settle before capture. Check for a soft note edge, sharp controls and a continuous background behind the clock and battery.

## Desktop

[Inspect the desktop details](../README.md#desktop). The 23 desktop images start with a complete window. The note and graph windows are 2880 × 1920 pixels. The two 1375 × 5290 tree details show the open tree at the top of the list, with 40 pixels of sidebar background at either edge. Use the same Jetty selection and scroll position in both schemes.

Wide note panes use 14 px text. Narrow panes use 16 px and retain the margins and editor gutter. Each comparison places Reading view on the left and Live Preview on the right at the same scale. Separate images show the selection moving from the note to its PDF, the end of the properties block, nested quotes and the start of each list guide.

## Replacing a set

1. Verify the installed theme files and [compare the three copies of Tide Atlas](./TESTING.md#tide-atlas-after-the-move). Keep the note, scroll position, font size and view settings consistent within a comparison. Use only fictional material and review the entire frame.
2. Check the shared Settings and theme browser on the portrait phone first. Capture Mobile under `images/mobile/`, then iPhone Duo under `images/duo/`, starting folded. Keep the device controls visible and preserve the complete frame at the original resolution. The README still opens with iPhone Duo, followed by Mobile and Desktop.
3. Update the desktop windows in `images/` and the focused captures in `images/desktop/`. Use a separate capture window for viewport overrides and verify that the native window size is restored when finished. Preserve both text margins, the gutter and the first and last lines. Include the folder tree, Reading view, Live Preview, Properties, quotes, tags, lists and Graph View. Pair the same region in both views.
4. Keep filenames stable for unchanged scenes. For new scenes, insert a descriptive Markdown image on its own line in the matching README section. Use one full-width image per paragraph. Give each comparison an individual close view for narrow screens.
5. Strip private metadata and inspect the exported pixels. Update the captions and version notes. Run `npm run check` and review the full document on a narrow screen. Keep preview status until the replacement captures have been checked.
