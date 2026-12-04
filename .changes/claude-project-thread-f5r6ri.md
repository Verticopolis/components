---
package: minor
---
- `audio/Audio`: `AudioEngine.setStyle("original" | "lobby")` picks how the
  music is played. `"lobby"` plays both tracks as elevator music: an electric
  piano in jazz voicings, the owner's tunes on vibes, a bossa bass, brushes,
  and the owner's tap groove on a rim. It crossfades like `setProgram`, keeps
  the title theme's loop so a handed-over beat lands in place, and builds its
  voices only when a game first picks it. `MusicStyle` is exported beside
  `ProgramKind`.
