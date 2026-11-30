---
package: minor
---
- `windows/problemLines` words a room card's problem lines from the facts
  the game's simulation decided (`problemParts`, `RoomProblemFacts`): the
  access and No Rate lines, a long walk, the lobby advice, the main gripe,
  why an empty room won't lease, a notice and the amenity helping it, in the
  card's order, with an optional Help link per line (`ProblemTopic`,
  `gripeTopic`). `joinProblemParts` puts lines read later between its halves.
- `windows/serviceLines` words a room's service facts (`serviceSections`,
  `ServiceFacts`) and a recycling center's bins (`recyclingLines`).
- `windows/problemCopy` holds the words both build on.
