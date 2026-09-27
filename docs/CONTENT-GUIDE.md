# Writing content

The website reads Markdown files directly. There is no article registry to edit. The file header supplies the card and page details, and the body supplies the article.

## Where to write

| Content | File | Page |
| --- | --- | --- |
| About | `ABOUT.md` | `/about` |
| Blog | `content/blog/your-post.md` | `/blog/your-post` |
| CVE | `content/cves/your-report.md` | `/cve/CVE-YYYY-NNNN` from its `id` |

Copy the matching file from `docs/templates`, change its header, then add your text below the closing `---`. Use UTF-8 and filenames made of letters, numbers, and hyphens. Both `.md` and `.MD` extensions are supported. File-based slugs are lowercased.

To add content through GitHub, upload the Markdown file to the matching content folder. A configured Vercel Git deployment builds the new page and updates the counts. Nothing is uploaded through the public portfolio itself.

## About

Edit `ABOUT.md`. Its `summary` appears on the home page. Its `description` introduces the full About page. Everything after the header appears in the full page, with the same headings, colors, tables, and callouts as the articles.

Use `##` for main sections and `###` for subsections. The page already supplies the main title. Keep profile claims tied to your published work and source links.

## Article headers

Every blog needs `title`, `description`, `category`, `event`, and `source`. Every CVE needs `title`, `description`, `source`, `id`, `product`, `severity`, and `date`.

Quote strings, especially titles containing colons and dates. Arrays such as `tags` use `['Python', 'Authentication']`. `draft: true` hides a file from the directory, counts, and article routes. Remove it or change it to `false` when ready.

| Optional field | Purpose |
| --- | --- |
| `color` | `violet`, `blue`, or `mint`; the blog card accent |
| `symbol` | A short literal formula or label on the card, such as `C ⊕ P` |
| `tags` | Topic labels |
| `order` | Lower numbers appear earlier; defaults to 1000 |
| `score` | CVSS value for CVEs |
| `affected`, `patched` | Version information in the CVE fact grid |
| `legacySlugs` | Old product-name URLs that should redirect to the CVE ID |

Reading time is calculated from the article. Navigation counts, directory totals, and home page counts use the discovered, non-draft files. The home page displays the first three blog cards, while `/blog` displays all posts. Changing content order never changes the total.

## Symbols, code, and formulas

Plain Unicode characters such as `⊕`, `∥`, `→`, `≤`, and `≥` display directly. Card symbols are literal text, not LaTeX. Keep them short.

Wrap payloads, tags, braces, and shell variables in backticks. For example, write `` `<User><A:->true</A:-></User>` `` or `` `${name}` ``. This displays the exact characters instead of interpreting them as markup.

Use fenced code blocks with a language for highlighting:

````markdown
```python
if length < 16:
    print("<tag> & {braces} $value")
```
````

Supported common languages include Python, JavaScript, TypeScript, Go, Rust, C, C++, Bash, SQL, JSON, XML, and HTML. Use `text` for a transcript or a language without a highlighter. Unknown languages remain readable plain code.

Inline math uses `$C \oplus P = K$`. A display formula uses two dollar signs on their own lines:

```text
$$
m = c^d \bmod n
$$
```

Formulas render with KaTeX and include accessible MathML. Code highlighting and math rendering happen on the server, not in the visitor's browser. Invalid formulas fail the content check with the file name and error. Escape a literal dollar sign in prose as `\$`, or put it in inline code.

## Colored callouts

```markdown
> [!NOTE] Scope
> State what the source proves and what remains untested.

> [!TIP] Useful detail
> Explain a parsing or implementation detail.

> [!WARNING] Limitation
> State an assumption that affects the result.

> [!FIX] Remediation
> Describe the change that addresses the issue.
```

The labels select blue, violet, amber, and green panels. Headings, bold text, links, lists, and code also work inside callouts. Keep `>` at the beginning of every callout line, including blank lines.

Custom titles are optional. A marker such as `> [!NOTE]` on its own line uses the default title. Both Windows and Unix line endings work.

## Tables, images, and links

Standard Markdown tables scroll horizontally when needed. Escape a pipe inside a table cell as `\|`, including inside inline code. Long code and display formulas also scroll within the article, keeping the page width stable.

Place optional screenshots in `public/images` and reference them as `![Useful description](/images/example.png)`. Prefer compressed images with meaningful alt text. Links to public source files should point to the exact repository commit when possible.

Raw HTML and JSX are not executed or rendered. Use Markdown instead. HTML examples belong inside fenced code blocks. This keeps payload examples visible and prevents an article from running scripts.

Headings get lowercase anchors such as `#technical-details`. Repeated headings and names reserved by the page layout (`main` and `contact`) receive a numbered suffix, such as `#contact-2`.

## Preview and checks

Run `npm run dev` and open `http://localhost:3000`. After adding or editing a file, refresh the page to read the changes. No imports, component map, or counter needs updating.

Run `npm run content:check` to validate all headers, duplicate CVE IDs, Markdown, and formulas. Run `npm test` to check rendering and automatic file discovery. `npm run build` also runs the content check before making production pages.

A production build is a snapshot of the files at build time. After changing files, rebuild locally or let your Vercel Git deployment rebuild them. The production server does not accept live content uploads.

With the updated production build running, use `npm run verify:local` in a second terminal. It compares the served pages and counts with your current files and checks local links and CVE redirects. If the files changed after the last build, rebuild and restart the server before checking again.
