# Installer security and release gates

## Cloudflare API token handling

- The browser installer keeps the token only in page memory while an install/update operation is active.
- The token is sent in an Authorization header to the configured ZERYNX Relay. It is not written by the browser code to LocalStorage, URL parameters, GitHub commits, or diagnostic output.
- The page clears its input and in-memory token reference in the operation's `finally` block and on `pagehide`.
- The Relay receives the token. This repository alone cannot prove that the deployed Relay never logs, persists, or forwards it elsewhere. Before production use, inspect the exact deployed Relay source, verify that request headers/bodies are never logged, verify no storage bindings are used for credentials, and test with a short-lived least-privilege token.
- Never paste a Cloudflare token into an issue, pull request, chat, or diagnostic report.

## Private source distribution

The source repository `ZerynxIT/ZERYNX-VPN` is private. Browser requests to anonymous GitHub API/raw endpoints cannot fetch it. The installer must not create D1/KV/Worker resources until source availability and integrity are verified.

Production distribution must use one of these explicitly approved approaches:

1. Publish a reviewed deployment bundle to a public release location, accepting that the deployed Worker bundle is publicly retrievable; or
2. Provide an authenticated private-source delivery mechanism with narrowly scoped access, without asking the user to paste a GitHub credential into the installer.

The current hardening branch performs an early source-access preflight and stops before creating Cloudflare resources when the private repository cannot be read anonymously.

## Required pre-production tests

- Confirm browser token is absent from LocalStorage, sessionStorage, IndexedDB, URL, console, diagnostics, and network error strings.
- Audit Relay source and deployed settings for request-header/body logging and persistence.
- Test API token expiry/revocation, missing permissions, multiple accounts, CORS failures, and interrupted uploads.
- Test idempotent retry/resume for D1 creation, SQL migrations, Assets upload, Worker deploy, and health check.
- Test against a disposable Cloudflare account/database before recommending production installation.
