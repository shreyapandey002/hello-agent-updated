The status vocabulary, led by the outcome: a coloured dot and a sentence-case phrase.

| Class | Dot | Use for |
| --- | --- | --- |
| `ha-status--done` | `done` | Replied in 38s, 4 findings sent back, Allowed |
| `ha-status--routed` | `routed` | Routed to Sales, Not sure who |
| `ha-status--waiting` | `waiting` | Needs approval, Held for review |
| `ha-status--blocked` | `blocked` | Blocked, Failed, Unhandled |
| `ha-status--received` | `ink-muted` | Received, nothing has happened yet |

- Write the outcome, not the state: "Replied in 38s" beats "Status: Sent".
- Add context with `ha-status__why` ("· via info@", "· Legal or Sales, 52/48").
- `ha-status--pill` adds the matching tint for filters and headers.
- The word always carries the meaning; the dot only reinforces it.
