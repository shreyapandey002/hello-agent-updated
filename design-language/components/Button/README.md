Buttons are pills; the primary button is the signing pen, so there is one per view.

- **Primary** (`ha-btn--primary`): `action` fill, `on-action` text. The single most important action: Book a demo, Approve refund.
- **Secondary** (`ha-btn--secondary`): transparent with a `border-bold` `ink` outline. Reject, See how it works.
- **Quiet** (`ha-btn--quiet`): text only. Toolbars and Show details.
- **On brand fields**: `ha-btn--tick` (tick fill, `on-tick` text) for the call to email the agent, and `ha-btn--on-brand` (white outline) beside it. Use these only inside `ha-on-brand`.
- Sizes: default 40px, `ha-btn--lg` 52px for marketing, `ha-btn--sm` 32px inside cards. Put an address inside a button with `ha-btn__mono`.

Consumer provides a `<button>` or `<a>` and a verb-first, sentence-case label. Don't place two primaries side by side; destructive actions are secondary plus a confirm.
