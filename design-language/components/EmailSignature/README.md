The email-client-safe version of AgentSignature, for the replies agents actually send.

- Table layout, inline styles, web-safe fonts (Arial, Courier New), no SVG and no web fonts: Gmail and Outlook strip them.
- The agent glyph is a `bgcolor` table cell with the initial in white (agent colour hex from tokens). Rounded corners degrade to square in Outlook; that is accepted.
- If a logo is needed (e.g. tenant-less replies from helloagent.email), use `assets/Exports/lockup-email-336x48@2x.png` at 168×24 with alt text "Hello Agent".
- Colours: text `#0F1513`, muted `#56615C`, link `#0F5B45`, rule `#DCE2DE`.
