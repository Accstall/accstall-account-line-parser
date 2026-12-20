# Accstall Account Line Parser

Browser-only combo-line splitter. Paste `field:field:field…` lines, review a table, copy a column, or export generic CSV/JSON and optional Bitwarden / KeePassXC / 1Password CSV.

**Live demo:** [accstall.com/en/tools/account-line-parser](https://accstall.com/en/tools/account-line-parser)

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

## Sister tools — Accstall Operator Toolkit

| Tool | What it does | Live Tool |
| --- | --- | --- |
| **[Browser Fingerprint Checker](https://github.com/Accstall/accstall-fingerprint-checker)** | Audit IP-timezone sync, WebRTC UDP leaks, WebDriver flags & WebGL/OS consistency. | [accstall.com/en/tools/browser-fingerprint-checker](https://accstall.com/en/tools/browser-fingerprint-checker) |
| **[Session Cookie Checker](https://github.com/Accstall/accstall-cookie-checker)** | Verify mandatory auth keys (`sessionid`, `c_user+xs`, `auth_token`) & Unix expiry across 6 platforms. | [accstall.com/en/tools/cookie-checker](https://accstall.com/en/tools/cookie-checker) |
| **[Cookie Converter](https://github.com/Accstall/accstall-cookie-converter)** | Detect and convert 10 cookie formats (Netscape, Playwright, AdsPower, GoLogin, HAR). | [accstall.com/en/tools/cookie-converter](https://accstall.com/en/tools/cookie-converter) |
| **[Anti-Detect Bulk Import Builder](https://github.com/Accstall/accstall-antidetect-import-generator)** | Merge up to 2,000 combo lines, JSON cookies, 2FA seeds & proxies into AdsPower/Dolphin/GoLogin/GeeLark CSVs. | [accstall.com/en/tools/antidetect-import-generator](https://accstall.com/en/tools/antidetect-import-generator) |
| **[Account Line Parser](https://github.com/Accstall/accstall-account-line-parser)** | Split up to 50,000 `login:pass:mail:2fa:[cookie]` lines & export CSV/JSON/Bitwarden/KeePassXC. | [accstall.com/en/tools/account-line-parser](https://accstall.com/en/tools/account-line-parser) |
| **[2FA Code Generator](https://github.com/Accstall/accstall-2fa-generator)** | Generate drift-corrected 6-digit RFC 6238 TOTP codes from any Base32 secret or `otpauth://` URI. | [accstall.com/en/tools/2fa-generator](https://accstall.com/en/tools/2fa-generator) |

Full toolkit hub: **[accstall.com/en/tools](https://accstall.com/en/tools)** ([Türkçe](https://accstall.com/tr/tools))
## License

MIT

