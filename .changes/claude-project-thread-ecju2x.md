---
package: minor
---
- `ui/settingsDialog` adds a Graphics section, shown when the state carries
  `graphics`: a frame rate limit (Off, 60, 30) and, where the game can choose
  (`graphics.renderer` set), how the tower is drawn (Automatic, Graphics card,
  Software). `SettingsControls` gains optional `setRenderer` and `setFrameCap`.
- `ui/settingsPrefs` keeps `renderer` and `frameCap`, with the `Renderer` and
  `FrameCap` types.
- `TowerEngine` takes an optional third argument, `{ maxFps }`, which caps the
  frame rate.
