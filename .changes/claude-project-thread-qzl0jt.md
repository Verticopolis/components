---
package: patch
---
- The desk puts its windows back where they were, at the size they were given, when the browser window grows
  again after a shrink (leaving full screen and going back in, say). A shrink still pulls each window in and
  shrinks it to fit, but no longer forgets its place: `MovableWindow` keeps the spot it was given and draws it
  inside its bounds, and `DeskWindow.fit` sizes a window from the size it was last given.
