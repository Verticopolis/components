---
package: minor
---
- `consent/answer`, `consent/prompt` and `consent/counts`: the analytics question every Verticopolis site asks. One `yes` or `no` answer in a `vc-consent` cookie shared across verticopolis.com (Global Privacy Control reads as `no`), the small bottom-right window that asks it, and a cookieless counts sender to `e.gumlark.com` that stamps the site and environment, sends only from production unless told otherwise, and asks PostHog for no person profile and no location lookup.
