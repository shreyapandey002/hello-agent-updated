Every email address and domain in `address` mono, so it can be read character by character.

- `ha-address`: `surface-200` ground, `radius-xs`. Wrap the domain in `ha-address__domain` to mute it when the role (sales@, info@) is the point.
- Add `ha-address__verified` (a `done` ✓) only when a custom domain's DNS is verified.
- `ha-address--plain` drops the ground inside running text.

Consumer provides the full address. Never truncate the local part.
