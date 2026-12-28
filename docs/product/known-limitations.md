# Known Limitations

This document describes the product and its technical limitations.

## Account and device state

Fenéla uses Supabase Auth and authenticated, user-owned PostgreSQL persistence for canonical preferences, Goals, Anchors, reminder preferences and factual event history.

Some compatibility/day-state UI data remains browser-local. Push subscriptions remain device-specific and belong to an authenticated Device row; a device identifier is not an authorization credential.

Full multi-device fanout is not implemented.

See [ADR-003: Authenticated User-Owned Persistence](../../decisions/ADR-003-authenticated-user-owned-persistence.md).

## Push notifications

Push notifications depend on:

- browser support;
- operating-system behavior;
- notification permission;
- service worker registration;
- VAPID configuration;
- storage availability;
- cron-triggered processing.

Reminder delivery is best effort.

Timing can vary because delivery depends on the cron trigger, deployment availability and the receiving device.

On iPhone and iPad, Web Push requires Fenéla to run as a Home Screen web app rather than only in a regular browser tab.

On Android, notification behavior depends on the browser and device configuration.

User-facing setup steps and the meaning of reminder states such as `Blocked` and `Not supported` are documented in [Using Fenéla](using-fenela.md).

## Reminder settings

For authenticated users, reminder `enabled` state and daily `start_time` are canonical account-owned `ReminderPreference` data in PostgreSQL. Push delivery remains device-specific.

Fenéla does not add sophisticated multi-device reminder fanout.

## Private browsing

Private or incognito browsing may restrict:

- notification permission;
- service workers;
- push subscriptions;
- persistent local storage.

Use a normal browser profile or installed PWA when testing reminders.

Private browsing is suitable only for basic UI checks.

## PWA updates

Fenéla does not include an in-app update prompt.

Browsers normally update the application automatically, but development testing may sometimes require clearing service worker or local browser state.

## Timezone

Authenticated reminder scheduling and factual event dates use the canonical IANA timezone stored in `user_preferences.time_zone`.

Some legacy/local compatibility behavior may still use browser-local state, but authenticated scheduling no longer assumes `Europe/Amsterdam`.

## Authentication and route protection

Fenéla uses Supabase Auth for user-owned persistence and derives authenticated identity server-side. RLS and ownership checks protect account-owned data; device identifiers are not treated as authorization credentials.

Validation, rate limiting and other abuse controls remain separate from authentication where they serve a different purpose. They reduce repeated use, cost exposure or storage growth but are not substitutes for identity and authorization.

See [ADR-003: Authenticated User-Owned Persistence](../../decisions/ADR-003-authenticated-user-owned-persistence.md) and [ADR-004: Reminder Preferences and Device Ownership](../../decisions/ADR-004-reminder-preferences-and-device-ownership.md).

## Account deletion and retention

Users can request permanent account deletion from `/auth`. Accounts inactive for 12 months or more are also deleted by scheduled retention processing through the same deletion core. Full behavior is documented in [Privacy and data lifecycle](privacy-data-lifecycle.md).

Two accepted limitations of the current implementation:

- No advance warning email is sent before 12-month inactivity deletion. Fenéla has no application email-sending infrastructure.
- The retention job scans Auth users in a single bounded, sequential run rather than a queueing platform built for unlimited scale. This is an accepted engineering trade-off for Fenéla's current scale.

## AI and safety limits

AI is currently limited to generating anchor suggestions.

The safety layer combines pattern-based checks, prompt restrictions and output validation. It does not provide comprehensive content moderation or reliable detection of every unsafe intention.

Indirect or unusual unsafe phrasing may still be missed.

## Dependencies and maintenance

Anyone running an independent copy must assess these risks and take responsibility for dependency maintenance.

A review on 28 December 2026 found:

| Dependency        | Finding                                                                              | Scope                                                                                                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vite 8.3.5        | Critical advisory GHSA-p4f5-76q4-ffq7                                                | Development/test dependency; relevant to a network-exposed Vite development server. Fenéla's development command uses Next.js and its tests use `vitest run`.                                                        |
| cross-spawn 7.0.6 | GitHub high-severity alerts; npm also reported critical advisory GHSA-ghv9-86vm-4v8m | Development dependency; Windows command/argument injection under specific spawn conditions. No application route accepting untrusted spawn input was found.                                                          |
| minimatch 9.0.9   | Medium-severity alerts                                                               | Development tooling; no production input path was identified.                                                                                                                                                        |
| semver 7.8.5      | Moderate advisory GHSA-rfgr-cjwv-66j6                                                | Also present through optional production dependency sharp 0.35.5; the vulnerable parser accepts untrusted ranges. No direct application input path was found; framework-wide reachability was not formally excluded. |

The full npm audit reported 10 affected package entries (2 critical, 8 moderate), including propagated parent packages. The production-only audit reported one moderate entry for semver and no high or critical entries. These are dated findings, not an assurance that no other vulnerabilities exist.

No dependency fixes were applied. Installation, tests and a successful build do not establish that the dependency set is secure.
