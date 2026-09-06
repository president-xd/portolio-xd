# Mohsin Lashari portfolio

A portfolio focused on penetration testing, red teaming, security disclosures, and CTF write-ups.

## Run locally

Install with `npm install`, then use `npm run dev`. `npm run build` creates the production output. `npm run lint` checks the authored source. The unchanged Shadcn catalog and its generated mobile hook are excluded from lint.

## Content

Blog posts live in `content/blog/*.mdx`. Disclosure notes live in `content/cves/*.mdx`. Both compile with MDX at build time and support highlighted code, callouts, and fact grids. Only trusted local MDX is compiled; visitors cannot submit executable content.

Listing metadata is in `lib/content.ts`. Add an MDX import and component entry to the appropriate `app/blog/[slug]/page.tsx` or `app/cves/[slug]/page.tsx` when adding a post. Add a matching metadata entry so it appears in the index and homepage.

Callout kinds: `note`, `tip`, `warning`, and `fix`. Use plain English and do not use em dashes.

## Sources

- Personal profile: https://github.com/president-xd/
- Earlier portfolio and contact: https://president-xd.vercel.app/about
- CTF source repository: https://github.com/president-xd/Writeups
- Research snapshot: `6f0bd440890f011879097b4b26d75748f82529b0`
- MCP disclosure: https://github.com/tumf/mcp-shell-server/security/advisories/GHSA-56qh-7rgp-wfgr
- AperiSolve disclosure: https://github.com/Zeecka/AperiSolve/security/advisories/GHSA-f7j8-f987-jw98

The LinkedIn page did not allow automated retrieval. The portfolio includes the supplied profile link, with no invented employment or education details. The MCP report is CVE-2026-85735. AperiSolve is CVE-2026-77336; its remediation section identifies version 3.4.2 as fixed even though the package summary says no patched version.

The original abstract hero artwork is saved locally in `public/security-loop.png`. There are no remote image dependencies, tracking scripts, contact form backends, or invented statistics.
