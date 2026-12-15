The custom-domain setup table: the DNS records a customer adds, with copy buttons and live status.

- Recommend the subdomain model (`agents.<client>.com`); never ask a customer to change their root MX.
- Type, name and value in mono; every value has a `ha-copy` button. Status uses StatusPill: Verified (`done`) or Waiting for DNS (`waiting`); a failed check is `blocked` with the reason.
- The header pill summarises progress ("2 of 3 records verified"). Close with the honest propagation note.
- Record values here are illustrative; engineering supplies the real ones from the mail provider.
