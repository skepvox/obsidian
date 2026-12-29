# Settings UI polish

## 2026-12-28 | Settings and core plugins

Use the [shared palette](../src/palette.css) and keep sizes local to [Settings](../src/settings.css). The following decisions apply across the index, Options and native plugin panes. See the [test results](./TESTING.md#settings-and-core-plugins) for device coverage.

- **Surfaces.** In Light, use cream note paper for groups. Mix three parts secondary background with one part current file for the page. In Dark, put raised groups on dark note paper. Use secondary for the desktop sidebar. Keep the current file wash for location, the selected file wash for a press and the search match color for the matched words.
- **Type.** Keep the 16 px title and 14 px section roles distinct. Use mixed case in Appearance and Font. Scale phone titles down to the section size when space runs short. Use 14 px phone labels with 13 px help and values before system scaling. Preserve 13 px desktop labels and 12 px help. Note headings and user font choices are independent.
- **Controls.** Keep a single fill behind the paired chevrons, including on tinted Appearance pickers. Commands, fields and pickers share 8 px corners on desktop and 12 px on mobile. Standard 44 px actions show a 38 px face with 3 px of clear, tappable space above and below. Allow labels to wrap and the button to grow. Standalone tools have round faces. Switches keep a fixed track within each scheme at normal contrast. The thumb moves right and turns teal when enabled. The Dark slider uses the same near-black as the off thumb, with a fine rim over the unfilled track.
- **Files.** Use a temporary line along the leading edge of the file whose context menu is open. Clear the line when the menu closes. An open, selected or focused file on its own keeps the leading edge clear.
- **Interaction.** Leave the native row indicator in place. Tab again to outline the individual switch or stepper half. Give only a single-action switch row the extra wash. Preserve error edges, disabled states and system contrast modes. A loading button retains its label for size and accessibility while the spinner is visible.
- **Fit.** Follow the pane width through Obsidian's 400 px breakpoint. Keep the short action pair together while it fits. Stack a long value with its status and chevron when the label needs a full line. Keep the circular plugin gear's entire 44 px square available for taps.
- **New Tab.** Match the [Files extension badges](../src/tree.css) in both schemes. On macOS the Command symbol and key share a tighter gap, leaving more space on both ends at the existing text size.

The earlier Appearance notes below describe the first pass. The current rules above take precedence where the two differ.

## 2026-12-26 | Appearance

The first pass covers the main Appearance pane, the desktop Settings sidebar and the community theme listing. The starting point was skepvox 1.0.3 in Obsidian 1.16.2. At a 900 px desktop window width, the comparison fixture gave Manage 72 px in Default and Minimal 9.1.4. In skepvox the action shrank to 56 px, splitting the word across two lines. The snippet count also lost its last characters. The phone already had a round font-size stepper, but its pickers and update button used different shapes and widths.

If installation fails, compare the folder name with the theme name in `manifest.json`. On the affected desktop the folder was named `Skepvox` while the manifest declared `skepvox`. After we set the old folder aside and reinstalled through **Appearance → Themes → Manage**, the folder name matched the manifest. The two stylesheets were identical. No desktop-specific package was needed.

### What to preserve

- **Desktop.** Short actions and pickers start at 104 × 32 CSS pixels. Use 8 px between them. At the standard size, Check for updates spans both columns (216 px), and the font stepper shares one column between two independent buttons. Let long values grow. Move the control group below its description before letters start breaking apart. Keep the custom icon's Choose button and optional reset aligned.
- **Phone.** Base color scheme and Check for updates fill the inner width. The theme picker and Manage share that width with an 8 px gap. At large text sizes they can take separate lines. Preserve the 44 px minimum target height, the native shape of the font stepper and the system's safe areas.
- **Both.** Allow long font names to wrap while keeping the warning and chevron visible. Center the font size between the visible reset icon and the stepper, with 16 px on either side at the tested size. Keep the accent swatch circular. Show FONT on both devices and APPEARANCE at the top of the phone pane.
- **Hierarchy.** Use the accent hue for control fills in Appearance and the theme browser. Cap saturation at 38% and clamp lightness to 35–65% before mixing. Mix 32% of that color into the primary action, or 20% in Latte and Dawn. Use 8% for secondary actions and 5% for pickers. The swatch shows the original choice. Note text, selections, other panes and stored preferences keep their existing colors.
- **Desktop sidebar.** Center the text line beside its icon, allow long labels to wrap and uppercase OPTIONS and CORE PLUGINS. Leave phone navigation unchanged.

The rules live in [the Settings stylesheet](../src/settings.css). The main pane is identified by the built-in light scheme option and the accent well. If Obsidian changes its markup, verify those markers, the hidden measuring dropdown and the update states before changing selector scope.

### Community theme listing

The active theme controls the whole theme browser. Before skepvox is active, the current theme supplies the installation screen. Once skepvox is active, the same rules apply to every theme listing. Keep the community plugin browser separate.

- Use the note background (`--background-primary`) for the page and description. The [palette](../src/palette.css) uses `#0e0c13` in Dark and cream paper (`#f6f1e6`) in Light. Place the version, author and actions on `--sk-raised` with a fine inset rule. Align the title with the description.
- Use solid muted buttons for Manage and primary actions such as Install and use. Give Check for updates and Stop using this theme a tinted fill and a 1 px inset border. Uninstall uses the same border over a transparent fill. Preserve visible keyboard focus and pressed feedback. On desktop the installed pair starts at 216 and 104 px, with an 8 px gap. On phones each action gets a full row.
- Obsidian 1.16.2 gives the two installed actions plain buttons. The trailing plain action receives the outline. Recheck the order and classes when Obsidian changes, including a pending update, translated labels and warning buttons.
- Match the directory thumbnail and [gallery](./SCREENSHOTS.md) to the current page colors. CSS cannot change the paper inside those images.

### Evidence and open checks

- The connected iPhone 15 Pro ran temporary Dark previews. In the 393 px sheet, both full-width controls measured 321 × 44 px. The paired theme controls filled the same 321 px. Each stepper button measured 47 × 44 px. Both uppercase headings and the 16 px gaps were verified. The installed theme listing showed two 321 × 44 px buttons and the correct page, panel and description colors. The previews were removed.
- Chromium and WebKit each checked 32 Appearance layouts across both schemes, five desktop widths, three phone widths and two text sizes. The lowest measured label contrast across eight accent settings was 6.1 to 1. The browser tests also cover the installed pair, primary action, surface colors, narrow layouts and 96 mobile browser transitions per engine. An additional sweep with Obsidian's styles covered 2,684 Appearance cases and 84 listing cases per engine using English, Portuguese, French and German samples.
- The final desktop Settings checks used browser fixtures. On macOS, a temporary preview in the fictional Tide Atlas test vault kept the same text positions within 0.1 px between Reading and Live Preview in both schemes. The test vault returned to its starting state.
- [ ] Verify the final build in desktop Obsidian at 640, 734, 810, 900 and 1120 px. Check keyboard focus on both halves of the stepper, short and long theme names, and the two-button update state.
- [ ] Verify Light on a physical phone, larger system text and landscape. Recheck a tablet or split view when available. Review the font selection and snippets subpages separately.
- [ ] In a future listing review, check the repeated theme name and the link row that leaves Setup alone on a phone. Try moving Get skepvox into Installation while retaining a clear heading for GitHub. Keep screenshot changes out of this release.

## Remaining panes

Use the desktop inventory as a starting point. Check each pane on both platforms where available. Record absent controls separately because Obsidian versions and enabled plugins change the list. Each entry describes what to inspect.

### Shared controls

- [ ] In **Interface**, keep slider travel and the percentage stable. Check phone toolbar, navigation and quick action rows.
- [ ] In **Editor**, align switches and the indentation stepper. Test long labels and keep note typography unchanged.
- [ ] In **General**, check language and date menus, update actions and account buttons. Distinguish sign-out and purchase actions from routine actions.
- [ ] In **Files and links**, let long paths and validation messages wrap without pushing menus or rebuild actions off screen.

### Search and lists

- [ ] In **Core plugins**, reserve space for the gear, shortcuts and switch, including rows with missing icons.
- [ ] In **Community plugins**, preserve the restricted-mode explanation and wrap long actions. Review available states without enabling plugins.
- [ ] In **Hotkeys**, wrap whole shortcuts and filters. Keep add and remove controls distinct. Check availability on mobile.
- [ ] In **Command palette**, align empty and populated lists, drag handles and add or remove actions.
- [ ] In **Page preview**, check search and the trailing switch column with long descriptions.
- [ ] In **Quick switcher** and **Backlinks**, check the same spacing on short lists and single rows.

### Paths, formats and editing tools

- [ ] In **Daily notes** and **Templates**, compare folder pickers, syntax links, format values and examples in both schemes.
- [ ] In **Unique note creator**, check narrow navigation labels, long paths and the format preview when enabled.
- [ ] In **Note composer**, align the menu and template picker. Keep the disclosure icon visible.
- [ ] In **Canvas**, keep menus aligned and move the slider below its label when the track becomes too short.

### Sensitive actions

- [ ] In **Keychain**, review the empty state, add icon and focus ring with dummy data. Preserve masking.
- [ ] In **File recovery**, match numeric field widths. Distinguish View and Clear with wording and styling.
- [ ] In **Sync**, review paired actions, long statuses and switch alignment in a fixture. Keep Disconnect distinct from Manage.

## Closing a pass

Record the date, scope, measured sizes and any skipped device checks here. Compare both schemes, narrow and wide layouts, larger text, translated labels, focus, disabled states and touch targets. Confirm an unrelated pane still looks the same. Run the [local checks](./TESTING.md#local-checks) and review the generated stylesheet. Keep private captures and vault data outside the repository.
