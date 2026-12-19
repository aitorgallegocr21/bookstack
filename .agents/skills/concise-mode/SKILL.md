---
name: concise-mode
description: Token-efficient concise response mode (Caveman-style) cutting prose filler while preserving 100% of code, file paths, commands, APIs, version numbers, and error details. Activate on implementation/mechanical tasks or when the user asks for concise/low-token replies.
---

# Concise Output Mode (Token Saver)

Use this mode during implementation, debugging, and mechanical `Task X.Y` loops to cut output tokens by ~50–65% without losing technical precision.

## Levels

- **`lite` (default):** Direct, structured prose; drop pleasantries, recaps of user prompts, and filler transitions. Keep full grammar for readability.
- **`full`:** Ultra-terse fragments and bullet lists; state only action, diff summary, verification result, and next step.

## Always Preserve (Never Compress)

- Code snippets, identifiers, types, and exact CLI commands.
- Clickable file links (`[name](file:///abs/path#L1-L2)`).
- Exact versions, metrics, counts, and error/stack-trace strings.
- Decisions requiring explicit user confirmation or safety warnings.

## When NOT to Use

- `/grill-me` alignment interviews, architectural design trade-offs, security reviews, or UX copywriting where nuance matters.
