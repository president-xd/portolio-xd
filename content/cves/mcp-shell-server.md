---
id: "CVE-2026-85735"
title: "mcp-shell-server: Git command allowlist bypass"
product: "mcp-shell-server"
description: "Unchecked Git configuration options allow command execution with the MCP server’s permissions."
severity: "High"
date: "2026-07-18"
tags: ["Command injection", "MCP security"]
patched: "1.1.2"
affected: "1.1.1 and earlier"
source: "https://github.com/tumf/mcp-shell-server/security/advisories/GHSA-56qh-7rgp-wfgr"
legacySlugs: ["mcp-shell-server"]
order: 1
---

## Summary

Unchecked Git configuration options bypass the command allowlist in mcp-shell-server. An attacker who controls tool input can execute commands with the server process’s permissions.

> [!WARNING] CVE-2026-85735
> The published report is also tracked as **GHSA-56qh-7rgp-wfgr** and credits **president-xd** as the reporter.


## Technical details

The argument policy fails to block Git configuration values that launch external commands. The issue affects deployments that allow Git. Shell metacharacters are not required.

## Impact

Command execution can expose or modify data accessible to the MCP server process.

## Remediation

> [!FIX] Upgrade to 1.1.2 or later
> The advisory lists version **1.1.2** as patched. Check the original report for the affected configuration and full technical details.


## Source

[Read the published advisory and reporter credit](https://github.com/tumf/mcp-shell-server/security/advisories/GHSA-56qh-7rgp-wfgr).
