# Security policy

## Reporting a vulnerability

Please report security problems privately, never in a public issue or pull request.

Use GitHub's private vulnerability reporting: open the repository's **Security** tab and choose **Report a vulnerability**, or go directly to <https://github.com/osessi/dahomey-design/security/advisories/new>. The report reaches the maintainer, [@osessi](https://github.com/osessi), only.

Include what you found, where (file, item or page), how to reproduce it, and its impact as you see it. You will get an answer within a week. Once a fix is ready, we agree together on when the advisory is published, and you are credited if you wish.

## Scope

- The registry items (`apps/www/registry/`), copied into other projects by the shadcn CLI.
- The site and its server code, notably the Pro waitlist (`apps/www/app/pro`, `apps/www/lib/waitlist*`) and the theme route (`/r/theme`).

## Supported versions

Only the latest version on the `main` branch is supported.
