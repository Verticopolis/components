---
package: minor
---
- `consent/privacy`: the studio's Privacy window, opened from a site's Privacy link or `#privacy`. It shows what is recorded and counted, changes the recording answer, and has Don't count me and Count me again. A browser that sends Global Privacy Control or Do Not Track sees why it isn't counted. `privacyLink` draws the one-word link a site's text holds.
- `consent/counting`: Don't count me in a shared `vc-dont-count` cookie, Do Not Track, and `mayCount`. `counts` now sends nothing for a visitor who isn't counted, and `consentAnswer` reads such a visitor as `no`.
- `consent/cookies`: the shared cookie helpers and names, moved out of `consent/answer`. No thanks and Don't count me remove PostHog's recording cookies.
- `consent/prompt`: `privacyHref` is optional, for text that links the Privacy window instead. On a touch screen its ✕, like the Privacy window's, takes a 44px tap (`.tap-reach` in `window.css`).
