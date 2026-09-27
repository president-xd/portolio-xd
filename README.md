# Mohsin Lashari portfolio

A Next.js portfolio for penetration testing, red teaming, security tools, and technical writeups. The original graphite, red, violet, blue, and mint design is used across the home page, directories, articles, and About page.

## Run locally

Use Node.js 24 and install dependencies with `npm ci`.

- `npm run dev`: development preview at http://localhost:3000. Refresh after changing a Markdown file.
- `npm run build`: validate the content and create optimized production pages.
- `npm start`: run that production build locally at http://localhost:3000.
- `npm test`: Markdown, symbols, footnotes, validation, and file discovery tests.
- `npm run lint`: checks authored source; the unchanged Shadcn catalog is excluded.
- `npm run verify:local`: checks a running local server against the current content files, including pages, counts, internal links, CVE redirects, and missing-page responses.

Use the production build to judge page loading speed. Development mode compiles routes on demand.

After adding content, run `npm run build`, then `npm start`. In a second terminal, run `npm run verify:local`. If using a different local port, pass its origin, for example `npm run verify:local -- http://127.0.0.1:3001`. This is an HTTP check; it does not replace checking layout and clicks in a browser.

## Write or add content

Read [the content guide](docs/CONTENT-GUIDE.md) and copy a [blog template](docs/templates/blog.md) or [CVE template](docs/templates/cve.md).

- Edit `ABOUT.md` for the home-page summary and the full `/about` page.
- Add a `.md` file to `content/blog` for a new post at `/blog/filename`.
- Add a `.md` file to `content/cves` for a new report at `/cve/CVE-ID`.
- Update `lib/projects.ts` to add a project to `/projects`.

No manual article imports, component maps, or counters are needed. The non-draft files determine directories, routes, and counts. The home page shows three featured writeups; the blog directory shows all posts. `order` controls their position.

Markdown supports colored callouts, syntax-highlighted code, tables, lists, images, links, Unicode symbols, footnotes, and KaTeX formulas. The renderer preserves code characters and removes executable HTML. The production build compiles the article content ahead of time.

## Vercel

The app uses standard Next.js with Node.js 24. `vercel.json` selects the Next.js framework and the normal install/build commands. No Cloudflare worker, Sites runtime, database, or adapter is required.

When you choose to deploy, import the repository into Vercel and keep the Next.js preset. Set `NEXT_PUBLIC_SITE_URL` to your final HTTPS origin for page metadata. Leave the output directory at the framework default. A new Git deployment reads the Markdown files again and generates the new pages and counts. These changes have only been tested locally, not published.

See the official [Next.js integration](https://vercel.com/docs/frameworks/full-stack/nextjs) and [supported Node versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).

The old `.openai/hosting.json` only records the earlier private preview. It is not used by this Next.js build.

## Performance

Pages and article HTML are generated during the build. Markdown, syntax highlighting, and math libraries stay on the server. Local Geist fonts avoid external font requests. The hero uses responsive Next.js image optimization. Article cards do not prefetch every long post, and the home page keeps its short featured selection.

## Research and sources

The 30 writeups were selected from the public [Writeups repository](https://github.com/president-xd/Writeups), reviewed at commit `6f0bd440890f011879097b4b26d75748f82529b0`. They cover web security, cryptography, reverse engineering, and binary exploitation. Each post links to the source and distinguishes saved-source analysis, offline checks, and untested remote behavior.

The About page uses the [GitHub profile](https://github.com/president-xd), the [earlier About page](https://president-xd.vercel.app/about), project repositories, and published advisories. LinkedIn did not allow automated retrieval, so no unsupported employment or education claims were added.

Published reports: [CVE-2026-85735](https://github.com/tumf/mcp-shell-server/security/advisories/GHSA-56qh-7rgp-wfgr) and [CVE-2026-77336](https://github.com/Zeecka/AperiSolve/security/advisories/GHSA-f7j8-f987-jw98). The AperiSolve remediation names version 3.4.2 even though the advisory package summary lists no patched version; the report preserves this distinction.

Use factual, plain English. Do not use em dashes in website content.
