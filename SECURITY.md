# Security policy

Angkat Rumah is a static browser game. It has no server and no accounts, and at runtime it makes no requests to other servers (it loads only its own files); progress is kept
in the browser's local storage. A security problem would most likely be in the build tooling or in the way the page handles
its own config and level files.

## Supported versions

| Version | Supported |
|---|---|
| 1.3.x | yes |

## Reporting a vulnerability

Please report it privately through
[GitHub private vulnerability reporting](https://github.com/aimanmalib/angkat-rumah/security/advisories/new), which reaches
only the maintainer, or contact [@aimanmalib](https://github.com/aimanmalib). Please don't open a public issue.

Include what you found, how to reproduce it and the browser you used. A fix is
released as a `v1.3.x` tag and credited to you in `CHANGELOG.md` unless you ask otherwise.
