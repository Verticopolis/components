---
package: minor
---
- `windows/desk/deskManual` exports `ManualWindow`, the Player's Manual on the desk: the Help window kept from what the manual's pages say they show, with Back and Forward, a clean game history, and a menu bar that prints, searches and sets the page's look. A game gives where the pages are, where a browser should open them, and which Help menu items it offers.
- `windows/desk/deskManualMenu` exports `manualMenuModel`, that window's menu bar, whose Help menu holds only the items a game offers.
- `windows/desk/deskManualProtocol` exports the messages between a game and the manual's pages (`MANUAL_PAGE_TYPE`, `MANUAL_COMMAND_TYPE`, `MANUAL_LOOKS`, `readPageMessage`, `readManualCommand`), so both sides read one definition.
