# Security

## Reporting a vulnerability

Please report it privately, not in a public issue.

Use GitHub's private report form: **[Report a vulnerability](https://github.com/hereisphil/lingoblack/security/advisories/new)**. Only the maintainer sees it. If you cannot use GitHub, write to the contact address on the [Privacy page](https://lingoblack.com/privacy).

A useful report says what you found, where (an address, a route or a file), how to reproduce it, and what someone could do with it. Please do not test against other people's accounts, and do not run anything that floods the site: it runs on a free plan with a daily request limit.

LingoBlack is maintained by one person. I will answer as soon as I can, and I will tell you what I found and what I changed.

## What is covered

The live site at [lingoblack.com](https://lingoblack.com/), the staging site, and the code in this repository. Only the latest deployed version is supported. There are no older releases to patch.

## What LingoBlack enforces today

[docs/security.md](./docs/security.md) lists what the API and the gate Worker enforce, where each rule lives in the code, and the security issues that are still open. [docs/dependencies.md](./docs/dependencies.md) covers the supply chain: the release cooldown, the frozen lockfile, the pinned GitHub Actions and the advisory check.
