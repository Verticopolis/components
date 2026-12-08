---
package: minor
---
- `render/transportSheet` exports `setTransportSheet`, `transportSheet`,
  `transportSheetGeneration` and the `TransportSheet` and `ShaftSheet` types:
  a game may draw its elevator shafts, cabs and straight one-story flights
  from its own image sheet. With none registered, nothing draws differently.
- `drawCarFront` takes the cab's kind as a last, optional argument, and the
  cab parts' `front` takes the kind first.
