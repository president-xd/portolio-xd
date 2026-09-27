---
id: "CVE-2026-77336"
title: "AperiSolve: PNG repair denial of service"
product: "AperiSolve"
description: "Unbounded PNG repair processing allows unauthenticated uploads to occupy analysis workers."
severity: "Moderate"
score: "5.3"
date: "2026-07-11"
tags: ["Denial of service", "File processing"]
patched: "3.4.2"
affected: "3.4.1 and earlier"
source: "https://github.com/Zeecka/AperiSolve/security/advisories/GHSA-f7j8-f987-jw98"
legacySlugs: ["aperisolve"]
order: 2
---

## Summary

AperiSolve’s PNG repair routine performs an unbounded search on uploaded data. Unauthenticated uploads can occupy workers and delay analysis jobs.

## Technical details

The repair routine tests combinations of byte positions. Attacker-controlled file content determines the search size, allowing a small file to trigger excessive processing.

## Impact

> [!NOTE] Availability impact
> The advisory reports no confidentiality or integrity impact. Request limits and the job timeout reduce the impact, but do not remove the expensive search.


## Remediation

> [!FIX] Fixed in version 3.4.2
> The remediation limits the search before it begins and adds a short time budget. Self-hosted installations should upgrade.


The advisory’s package summary says “None” under patched versions, while its remediation section explicitly identifies **3.4.2** as the fix. The version above follows that remediation section.

## Source

[Read the original advisory, remediation, and reporter credit](https://github.com/Zeecka/AperiSolve/security/advisories/GHSA-f7j8-f987-jw98).
