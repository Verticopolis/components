---
package: minor
---
- `windows/elevatorSchedule/elevatorSchedule`: the elevator Schedule dialog
  (`showElevatorScheduleDialog(modal, ctx, { apply })`), opened in the shared
  modal: the floors grid with each floor's Serve stop and the cars' home
  floors, the response steppers, the cars-on-shift strip, and, where the
  game's rules offer assistance, the Rush, Balanced and Feeder presets,
  Auto-tune, the Auto check box and the advice line. The game hands it its
  live stops, its Auto-tune, facts and preset answers, and the ranges its
  controls keep to (`ScheduleLimits`); OK hands back the working schedule.
  `scheduleTypes`, `scheduleRules` (`scheduleDialogUX`, `hotspotFloors`),
  `scheduleState` and `scheduleTemplate` hold its shapes, its rules and its
  view.
