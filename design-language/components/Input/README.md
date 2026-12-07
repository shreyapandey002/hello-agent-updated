Text inputs, search and mono values, each with a label above.

- Wrap in `ha-field`: `ha-field__label` (sentence case), the `ha-input`, then `ha-field__hint` or `ha-field__error`.
- `ha-input--mono` for domains, addresses and DNS values. `ha-input--error` swaps the border to `blocked` and pairs with an error line that says how to fix it.
- Leading icons come from the Icons set at 18px in `ink-muted`; `ha-kbd` shows a shortcut.
- Focus shows the 2px `focus` ring. Borders use `line-strong` (3:1).
