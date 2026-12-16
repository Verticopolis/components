---
package: patch
---
- `ui/uiModal`: Tab stays inside the open window. From its last control Tab
  goes to the first, and Shift+Tab from the first goes to the last; a native
  modal `<dialog>` let the focus out to the page once per lap. The title
  bar's ✕ is out of the Tab order, as a window's close box is on the
  desktop; Esc still closes the window.
