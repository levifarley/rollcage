# ADR 0007: Strict by default

- Status: Accepted (D9)
- Date: 2026-12-09

## Context
Profiles coach (warn), guided (ask) and strict (deny) were considered as the default.

## Decision
Strict for everyone by default. Every block states why, the exact next step, and how a human overrides it (once by default, with a logged reason). /claudemod:why explains the last decision.

## Consequences
The quality of block messages and onboarding is a hard requirement, or new users bounce off. In auto mode, strict denies mean no gate is ever silently passed.
