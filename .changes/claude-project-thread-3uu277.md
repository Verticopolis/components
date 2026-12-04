---
package: major
---
- `windows/scenarioList`: the three marks are medals now, named Bronze, Silver and Gold
  (`SCENARIO_TIER_NAMES`), drawn as a shelf of pixel medals on ribbons, each lit in its own
  metal up to the best result. `scenarioTrophiesTemplate` is renamed `scenarioMedalsTemplate`,
  and the `.scn-trophies`, `.scn-trophy-row`, `.scn-trophy` and `.scn-trophy-word` classes
  are `.scn-medals`, `.scn-medal-row`, `.scn-medal` (with `won` and `bronze`, `silver` or
  `gold`) and `.scn-medal-word`. The goals table's column heads carry their medal. A game
  colors the medals with `--medal-ribbon`, `--medal-bronze`, `--medal-bronze-face`,
  `--medal-silver`, `--medal-silver-face`, `--medal-gold` and `--medal-gold-face`; the old
  `--trophy` token is gone. High Contrast sets every one of them to its ink; a game that sets
  its own metals sets them for its own look only, so High Contrast keeps its ink. The medals
  are drawn one unit per pixel on a 16-pixel grid and shown at 16 pixels; a game that scales
  them keeps to whole multiples of 16 so their edges stay crisp.
- `windows/scenarioList`: a `ScenarioGoal` may be `needed`, a pass-or-fail goal whose one
  mark spans the three columns with "Needed for every medal".
- `windows/scenarioList` exports `scenarioMedalTemplate(tier)`, one won medal, for a
  game's own checklist beside a mark's name.
- `windows/scenarioList`: a scenario not yet won reads "Not won yet" to a screen reader too
  (`scenarioBestText`), as it does on screen.
