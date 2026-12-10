# ADR 0003: Enforce with hooks, not an MCP server

- Status: Accepted (D6)
- Date: 2026-12-09

## Context
An MCP server was considered as the core mechanism.

## Decision
Use hooks for enforcement and skills/rules for guidance. No MCP server in v1. MCP stays the right fit for companion tools that provide capabilities (e.g. test generation), which a plugin can bundle later.

## Consequences
No server process and no per-session token cost for tool definitions. Enforcement is deterministic.
