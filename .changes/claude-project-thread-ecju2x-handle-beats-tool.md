---
package: minor
---
- `TowerEngine.handleBeatsTool(shaft)`, when the game sets it, lets a shaft
  handle take a press, and its hover, even while a tool that acts on a click
  is armed: a game can let the Elevator tool's press on a shaft's box or pit
  extend that shaft instead of building a new one.
