# Audit log

Three audit-and-rework rounds on the v3 system (23 Nov 2026). Each component was rendered in both themes, every token pair was contrast-checked by script, and every asset was rendered at its real use size. Severity: **Red** = blocks shipping · **Amber** = fix soon or accepted with a rule · **Green** = fine.

## Round 1: audit of v3 as first published

| # | Finding | Severity | Fix |
| --- | --- | --- | --- |
| 1 | At 16px the landing arrow vanishes (mint on paper inside the tile), and there were no favicon or PNG icon files. | Red | Added a small-size favicon mark with a heavier arrow, plus favicon 16/32/48, apple-touch 180 and manifest 192/512 PNGs. |
| 2 | Agent signatures depended on SVG, web fonts and CSS, which Gmail and Outlook strip. | Red | Added EmailSignature (tables, inline styles, web-safe fonts) and @2x PNG lockups for email. |
| 3 | No form controls, tables or empty states, so routing settings, domain setup and policy rules couldn't be built. | Red | Added Input, Tabs, Toggle, DomainSetup (DNS records), PolicyRules and EmptyState. |
| 4 | No icon set; the system leaned on an outside library. | Red | Drew 20 icons on a 24px grid at 1.75 stroke, including the brand's landing glyph. |
| 5 | Incomplete logo kit: no white one-colour version, stacked lockup, social images or patterns. | Red | Added white lockup and mark, stacked lockups, OG image, LinkedIn banner, social avatar, two patterns, and an AssetKit page. |
| 6 | Disabled buttons used 45% opacity and failed contrast. | Amber | Explicit `surface-200` / `ink-muted` disabled style. |
| 7 | No reduced-motion handling. | Amber | `prefers-reduced-motion` turns off transitions. |
| 8 | No layout tokens for containers, gutters or breakpoints. | Amber | Added a `layout` token family. |
| 9 | Lockup minimum (96px) was too small; the arrow disappears at 14px tall. | Amber | Minimum raised to 120px wide; favicon mark for tiny sizes. |

## Round 2: audit after rework 1

| # | Finding | Severity | Fix |
| --- | --- | --- | --- |
| 10 | The new stacked lockup repeated the mark: two landing arrows stacked. | Red | Rebuilt with the mark above a plain "hello agent". |
| 11 | The email PNG lockup was cropped at 320px wide. | Red | Re-exported at 336×48 @2x. |
| 12 | Logo preview: the "on brand" tile lost its background in light theme, hiding the paper lockup. | Red | Tile now sets `brand` directly. |
| 13 | Stacked lockup clipped the descender of the g. | Amber | Canvas extended. |
| 14 | Warn and Needs approval are both amber. | Amber | Needs approval carries an outline and different words; documented in PolicyRules. |
| 15 | DNS record values in DomainSetup are illustrative. | Amber | Flagged in the component guideline for engineering to replace. |

## Round 3: final audit

Every component re-rendered in Paper and Ink; contrast script re-run (0 failures in either theme); every logo re-rendered at 16px, 32px, 20px tall and display size; all asset files checked for cropping.

**Red flags: none.**

Accepted, with rules in place:

| Item | Severity | Rule |
| --- | --- | --- |
| In Ink theme, `brand` panels sit only 1.4:1 from the ground. | Amber (accepted) | Separate brand panels with `space-8` or a `line` edge in dark marketing layouts. |
| `agent-clay` and `blocked` are both warm reds-browns. | Amber (accepted) | Agents only appear as initialled squares; blocked only as a dot plus a word. They never share a shape. |
| Email signature corners go square in Outlook. | Green | Accepted degradation. |

Outside the design system (needs people, not pixels):

- A type designer's pass on the wordmark's spacing and the h-arrow join.
- Trademark and domain search on the landing h before public launch.
- Real DNS values and policy names from engineering.
- Usability test of the Needs-you mailbox with two or three admins.
