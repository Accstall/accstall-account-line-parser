# Accstall Account Line Parser

Browser-only combo-line splitter. Paste `field:field:field…` lines, review a table, copy a column, or export generic CSV/JSON and optional Bitwarden / KeePassXC / 1Password CSV.

**GitHub Pages:** [accstall.github.io/accstall-account-line-parser](https://accstall.github.io/accstall-account-line-parser/)

**Accstall.com:** [accstall.com/en/tools/account-line-parser](https://accstall.com/en/tools/account-line-parser)

## Privacy contract

1. **Runs in the browser.** Parse and convert in JavaScript. The paste is not sent to a backend, logged, or written to `localStorage` / `sessionStorage` / IndexedDB.
2. **Split limit.** The tool splits on the first N−1 delimiters. Everything after the last split stays in the last column, including further `:` characters inside a password or cookie JSON.
3. **Downloads are plaintext.** CSV/JSON files stay on disk. Delete them after import.
4. Size cap: 2 MiB or 50,000 lines. Over cap → empty result + “too large”.

Empty field ≠ missing column:

- `user::email` → password is empty, 3 cells if limit ≥ 3. Keep it.
- `user:email` with limit 3 → short row, padded with `''`, flagged `short`. Not dropped.

If the last cell still contains the delimiter after a full split → `warning: long`.

## Run locally

Open `index.html` in a browser. No build step.

```
npm test
```

Vendor exports are CSV only (Bitwarden login CSV, KeePassXC CSV, 1Password CSV). This tool does not emit 1PUX, KeePass XML, or a Bitwarden JSON vault.

## Sister tools

- [accstall-2fa-generator](https://github.com/Accstall/accstall-2fa-generator)
- [accstall-cookie-converter](https://github.com/Accstall/accstall-cookie-converter)

## License

MIT
