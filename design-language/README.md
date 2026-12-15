Hello Agent gives AI agents their own email addresses. People write to an agent the way they'd write to their best colleague, and the work comes back done in the same thread. The brand is built on that reply.

**Big idea:** the colleague who always replies.
**Tagline:** Re: it's done.
**Descriptor:** Email-native agents for business work.

## Personality

Punctual, dry, unflappable, on your side. Hello Agent is the colleague who answers every email, has never once said "just circling back", and is a little smug about how fast it was. It talks to CXOs and ops leads as equals: no hype, no jargon, a joke where one fits.

## The colour story: signing ink and the tick

Green means two things everyone already knows, and Hello Agent promises both.

- **Signing ink (`brand`, `action`).** Green ink has long been the senior signatory's pen; Indian government office rules once reserved it for the most senior officers. It stands for authority and accountability: the approver, the person who signs for an action. Use `brand` (ink viridian #0E4A43) for the logo and full-bleed marketing fields, and `action` (signing green #0F5B45) for the things only an authorised person does: primary buttons, Approve, links. `brand-deep` (#0B3F45) is the deepest ink for footers and dark sections.
- **The tick (`tick`).** Green is also the universal colour of done. `tick` (#BDF0D4) marks finished work and nothing else: the highlight behind "Done.", the "Re:" on brand fields, the logo's arrow on dark grounds. If nothing is finished, nothing is mint.
- **The brand colour IS the done colour.** In the product, `done` uses the same green, so there is no separate success colour. `waiting` (amber) means a person is needed, `blocked` (red) means stopped, `routed` (indigo) means the router chose.

Rules:

- Marketing: whole sections in `brand`, `surface-raised` or `routed-tint`. Colour carries meaning: routing panels sit on `routed-tint`, trust panels on `brand`.
- Product: calm. `surface-100`, `surface-200`, `surface-raised` and `ink`, with colour only for status, agents and the one primary action.
- Never use `tick` for decoration, selection or counts. Selection is `routed-tint`; counts of waiting items use `waiting-tint`.
- Two themes: **Paper** (light) and **Ink** (dark, a deep teal ground, not grey). In Ink, `action` lightens to #7FD6AE with `on-action` ink text.
- Focus: a solid 2px `focus` ring with a 2px offset, 3:1 or better on every surface in both themes.

## Signature devices

1. **Re:** Every marketing headline is written as a reply to a real request: "Re: can someone update the ERP?". Set "Re:" in `tick` on `brand`, or `action` on paper (ReplyHeadline).
2. **The timestamp punchline.** Every answer carries "replied 41 seconds later" in `meta` mono. Show speed; never claim it.
3. **The tick swipe.** One phrase per message gets the `ha-tick` highlight, and only when it marks finished work ("Done.", "it's done.").
4. **The landing h.** The logo's h whose leg lands as an arrow: the work comes back down to you. Use it as the mark, favicon, app icon and loading state.

## Logo

- The lockup is "hello agent" in Archivo Expanded ExtraBold, lowercase, with the first h's right leg turned into a downward arrow that drops below the baseline. In running text the product is "Hello Agent".
- Use only the files in **assets/Logos**. On paper: all `brand`. On `brand` or dark grounds: paper letters with the arrow in `tick`. One-colour: black.
- The mark alone (the landing h) is the app icon, favicon and loading state. Agents never use it as an avatar; they use their AgentGlyph.
- Clear space: the height of the arrowhead on every side. Minimum: lockup 120px wide on screen; mark 24px, or the favicon version from 16 to 24px.
- Don't separate the arrow from the h, recolour the arrow on paper, outline, rotate or add effects.

## Asset kit

Everything lives under Assets; the AssetKit page shows each file in place.

| Need | File |
| --- | --- |
| Logo on paper | Logos/helloagent-lockup.svg |
| Logo on brand or dark | Logos/helloagent-lockup-paper.svg |
| One-colour print / photography | Logos/helloagent-lockup-black.svg · -white.svg |
| Square spaces | Logos/helloagent-stacked.svg · -stacked-paper.svg |
| Mark alone | Logos/helloagent-mark.svg (+ paper, black, white) |
| Favicon | Logos/helloagent-favicon.svg + Exports/favicon-16/32/48.png |
| App and home-screen icons | Logos/helloagent-app-icon.svg + Exports/apple-touch-icon-180.png, icon-192.png, icon-512.png |
| Email (no SVG) | Exports/lockup-email-336x48@2x.png at 168×24 |
| Link previews and social | Social/og-image-1200x630.png, linkedin-banner-1584x396.png, social-avatar-400.png |
| Icons | Icons/*.svg (20) |
| Backgrounds | Patterns/landing-cascade-brand.svg · -paper.svg |

## Typography

One family in three widths, plus a mono for exact things.

- **Archivo Expanded** (`display-xl` to `display-s`, `heading-wide`): headlines, written as replies. In the product only `display-s` (page titles) and `heading-wide` (approval card titles).
- **Archivo** (`heading`, `body-l`, `body`, `body-s`, `label`): all UI and running text. Labels are sentence case.
- **Archivo Condensed Black** (`numeral`): big numbers on marketing (41s, 128). Never for words.
- **Martian Mono** (`address`, `meta`): every email address, domain, timestamp, run ID and policy reference.

## Shape, space, depth

- Layout: `container-max` 1200px for marketing, `gutter` 24px, mailbox columns `sidebar-width` + `list-width` + fluid reading pane, collapsing at `breakpoint-md`.
- 4px grid: `space-1` to `space-9`. Product cards pad `space-4`; marketing panels pad `space-7`.
- Buttons and status pills are `radius-full` pills. Cards `radius-md`, marketing panels `radius-lg`, agent glyphs `radius-xs`.
- Marketing cards carry a `border-bold` ink outline (ha-card). Product cards use `border-hair` `line`.
- No shadows except `shadow-overlay` on menus, dialogs and the composer. No gradients, glows or blurs anywhere.

## Voice

- Marketing headlines and empty states may be witty. Approvals, blocks, errors and anything about money are plain and exact: say what the agent wanted, what happened, and what was not done.
- Second person to the reader; agents write first person in their emails ("I've marked the invoice Partially Paid").
- Agents are "agents" (Sales Agent, Finance), never bots. No emoji. No em dashes in UI copy.
- No pseudo-technical theatre (`AUTONOMOUS_RUN`, "neural intent analysis", "mesh hub").

Voice bank:

| Where | Line |
| --- | --- |
| Hero | Re: can someone update the ERP? / Done. |
| Routing | One address. The right agent. |
| Custom domains | Your domain. Our agents. |
| Governance | Every action, signed for. |
| Billboard | Out of office? Your agents aren't. |
| Social | Has never once said "just circling back." |
| Onboarding email | Re: per your last email, it's done. |
| Empty state, Needs you | Nothing needs you. Go get a coffee. |
| Approval card | Finance is waiting, not guessing. |

| Instead of | Write |
| --- | --- |
| Neural intent analysis | Works out who should answer |
| SUCCESS_DISPATCHED | Replied in 38s |
| Status: Received · Handled by: Treaty Comparison Agent | 4 findings sent back |
| Agents are governed by robust operational boundaries | Agents only do what you've allowed. Everything else waits for a yes. |

## Product patterns

- **Needs you first.** The mailbox opens on a queue of what is waiting on a person: approvals, holds, unhandled mail, low-confidence routes. When empty, show the empty-state line.
- **Two-line rows that lead with the outcome** (ConversationRow): subject and time, then a StatusPill with the result ("Replied in 38s", "Needs approval").
- **Every routed thread explains itself** (RoutingNote). **Every policy decision shows evidence** (PolicyDecision).
- **Every agent has an identity** (AgentGlyph): a colour from `agent-indigo` … `agent-rose` and an initial, used in rows, threads, signatures and the sidebar.
- **Workspace switcher** at the top of the sidebar shows the tenant domain with a `done` tick when DNS is verified.

## Iconography

- Use the Hello Agent set in Assets/Icons: 20 line icons on a 24px grid, 1.75 stroke, round caps and joins. Inline with `currentColor`.
- 16px in dense rows, 20px in navigation and buttons, 24px standalone. For anything missing, draw on the same grid or take the nearest Lucide icon at 1.75 stroke.
- Status uses dots plus words, not icons. Agents use glyphs, not icons.

## Email

Agent replies are real emails, and email clients strip SVG, web fonts and most CSS. Use EmailSignature (tables, inline styles, Arial and Courier New) and the PNG lockup; never the web components.

## Accessibility

- Every text pair in tokens meets 4.5:1 in both themes; controls, focus rings and status dots meet 3:1.
- Status is never colour alone: every dot has a word. Agent colours are paired with an initial.
- Disabled controls use `surface-200` with `ink-muted` text, not reduced opacity.
- Motion respects `prefers-reduced-motion`.

## Motion

One signature motion: when a reply lands, it slides up 8px and fades in over 200ms ease-out, and its timestamp counts up to its final value ("replied 41 seconds later"). Everything else is 120 to 160ms ease-out on hover and press. No looping animation.
