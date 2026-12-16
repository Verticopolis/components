---
package: minor
---
- `windows/bulletinLog` exports `BulletinLog`, the Bulletin's news log (newest line on top, a fixed cap, a scrolled-back reader kept in place), with `bulletinWellTemplate` for the well it draws in.
- Good and bad Bulletin lines now color their text as well as their edge (`--good`, `--bad-ink`), as money lines already did; each pair passes WCAG AA in every scheme.
