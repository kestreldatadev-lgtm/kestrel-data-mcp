# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `1.2.x` | Yes |
| `< 1.2.0` | Upgrade to latest |

## Security Design

- **Zero Runtime Dependencies**: `kestrel-data-mcp` runs on pure Node.js ESM (`>=18`) with zero third-party `node_modules` packages.
- **No Credential Exfiltration**: Optional `APIFY_TOKEN` is sent exclusively over HTTPS (`Authorization: Bearer`) to `https://api.apify.com` when invoking Kestrel Data's published Apify Actors.
- **SSRF Protection**: Both the local Edge fallback and the public Streamable HTTP endpoint (`https://kestreldata.pages.dev/api/mcp`) enforce strict SSRF blocks against private, loopback, link-local, metadata, and non-HTTP(S) targets.
- **Non-Root Container**: The included `Dockerfile` executes under the unprivileged `node` user.

## Reporting a Vulnerability

Please report security issues privately by emailing `kestreldata.dev@gmail.com` with reproduction steps. We acknowledge reports within 48 hours and publish coordinated fixes promptly.
