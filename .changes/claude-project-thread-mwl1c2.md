---
package: minor
---
- `ui/titleScreen/titleScreen` takes an optional `update` (`TitleUpdate`): an
  Update button in an amber outline, first in the top row beside Install,
  for a game to show while a newer version waits. The update and install
  buttons now sit together in a `.splash-tools` row left of the mute. Under
  520 px wide, Update takes Install's place.
- `ui/titleScreen/titleScreen` takes an optional `versionLink`
  (`TitleVersionLink`) that makes the version line a link, opened in a new
  tab, for a game's release notes.
- On a touch screen the pocket desk title screen's top row (Sponsor, Update,
  Install and the mute) is 44 px tall with 8 px between the buttons.
- The desk title screen's version line is darker, at 4.5:1 or better against
  the gray bar.
- `ui/desk/deskTaskbar` takes an optional `update` handler and a
  `setUpdate(waiting)` method: an Update button in the tray, before the
  monitor, while a newer version waits. It shows on the pocket desk only,
  where it replaces the Information bar's Update chip; under 390 px wide the
  clock steps aside for it. `TrayIcon` gains `"update"`.
- Away from the desk, on a phone, the Information bar's Update chip keeps its
  word and is 44 px tall.
