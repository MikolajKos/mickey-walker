# Security

Short threat model and checklist for this blog. Keep it updated when the attack surface changes.

## Attack surface today

The site is statically generated: no database, no login, no forms, no user input.
Code that touches request data:

| File | What it handles | Review |
|---|---|---|
| `proxy.ts` | URL path and the `Accept-Language` header, only to redirect `/x` to `/<lang>/x` | Read in full on every change |
| `next.config.ts` | Security headers and CSP | Read in full on every change |
| `package.json` / `package-lock.json` | Third-party code | Review every added or updated dependency |
| `content/**/*.mdx` | Blog posts. MDX is compiled to code at build time | Only the site owner writes posts |
| `lib/posts.ts` | Reads post files from `content/` at build time and validates their `meta` | Read on change |

Dependencies added for posts (official Next.js MDX setup): `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react`, `@types/mdx` (dev).
They run at build time to compile MDX; post metadata uses `export const meta` instead of YAML frontmatter, so no extra parser is needed.

UI components (`components/`, CSS, animations) only render our own content.

## Rules

- No `dangerouslySetInnerHTML`. It is the main XSS vector in React.
- Review every `"use server"`, `route.ts`, `fetch(` to external services and `process.env` in full.
- Secrets live only in `.env*` files, which are git-ignored. Never commit them.
- MDX is code: only the site owner writes posts. Never render MDX from anyone else.
- `proxy.ts` is for routing only, never for access control.
- Keep dependencies minimal. Every new package needs a reason (see the README/brief).
- Images: strip EXIF (GPS, device) before adding them to the repo.

Quick check:

```bash
grep -rn --include=*.ts --include=*.tsx -E "dangerouslySetInnerHTML|use server|process\.env|fetch\(" app components lib proxy.ts
npm audit
```

## Headers (`next.config.ts`)

- **Content-Security-Policy**: only same-origin resources. `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`.
  - Known trade-off: `script-src` allows `'unsafe-inline'` because Next.js inlines hydration scripts. A nonce-based CSP would remove it but forces dynamic rendering and is incompatible with Partial Prerendering. Acceptable while the site has no user input. **Revisit before adding comments.**
  - Adding an external source (e.g. audio files on another host) means adding that exact host to the matching directive (`media-src`), never a wildcard.
- **Strict-Transport-Security**, **X-Content-Type-Options**, **X-Frame-Options**, **Referrer-Policy**, **Permissions-Policy**, **Cross-Origin-Opener-Policy**.
- `poweredByHeader: false`.

## CI (`.github/workflows/ci.yml`)

Every pull request and every push to `main` runs lint, type check, build and `npm audit --audit-level=high --omit=dev`.
The workflow has read-only permissions, actions are pinned to commit SHAs (Dependabot keeps them updated),
and checkout does not persist credentials. Do not merge a PR with a red check.

## Accounts (the most likely real attack)

- 2FA (authenticator app or hardware key, not SMS) on GitHub, Vercel and the domain registrar.
- GitHub: enable Dependabot alerts and security updates for the repository.

## Before adding comments (stage 9)

This changes the threat model completely: database, API, untrusted input, spam.
Before merging: full manual review of all server code, input validation, output escaping,
rate limiting, Turnstile verification on the server, moderation before publishing,
and a decision on a nonce-based CSP.
