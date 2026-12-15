A governance decision card: waiting for approval, blocked, or allowed.

- Title in `heading-wide`, written as a sentence about what the agent wanted ("Finance wants to refund ₹24,000.").
- Body: what happened and, always, what was not done ("Nothing has been sent.").
- Evidence line in `meta` mono: policy id and version, run id, time. Never optional.
- `ha-policy--approve` (waiting tint) gets Approve (primary, the signing pen) and Reject (secondary). `ha-policy--block` uses blocked tint and no actions. Plain `ha-policy` is for allowed actions in an audit trail.
- No jokes here. Ever.
