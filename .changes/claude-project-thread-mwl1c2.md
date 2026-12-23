---
package: minor
---
- `ui/titleScreen/titleScreen` takes an optional `update` (`TitleUpdate`): an
  Update button in an amber outline, first in the top row beside Install,
  for a game to show while a newer version waits. The update and install
  buttons now sit together in a `.splash-tools` row left of the mute. Under
  390 px wide, Update takes Install's place.
- `ui/titleScreen/titleScreen` takes an optional `versionLink`
  (`TitleVersionLink`) that makes the version line a link, opened in a new
  tab, for a game's release notes.
- On a touch screen the pocket desk title screen's top row (Sponsor, Update,
  Install and the mute) is 44 px tall with 8 px between the buttons.
- The desk title screen's version line is darker, at 4.5:1 or better against
  the gray bar.
- On a phone the Information bar's Update chip keeps its word and is 44 px
  tall; on the pocket desk it takes its own line under the speed buttons.
