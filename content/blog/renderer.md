---
title: "Renderer: a secret inside a public upload directory"
description: "Following a file-rendering route to the cookie value used by a protected developer page."
category: "Web security"
event: "scriptCTF 2025"
color: "blue"
symbol: "[]"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/scriptCTF/2025/Web/Renderer"
tags: ["Information disclosure", "Static files", "Authentication"]
order: 103
---

## Overview

Renderer is a Flask application that accepts images and displays them through a rendering page. Its developer endpoint grants access when a cookie matches a secret stored on disk. That secret file sits inside the same directory that Flask serves as public static content.

The challenge does not require escaping the upload directory or executing a script. Reading a file already within the public tree provides the value needed to satisfy the developer check. The rendering endpoint makes that relationship visible by accepting a path and embedding it in an iframe.

## File handling

Uploaded images are saved under a random hash in `static/uploads`. The server redirects the browser to `/render/<filename>`, where the page embeds the corresponding static URL. The upload validator accepts a short list of image extensions, but the rendering route is independently reachable and does not apply that validator.

```python
@app.route('/render/<path:filename>')
def render(filename):
    return render_template('display.html', filename=filename)
```

The `path` converter permits slash-separated values. The template then builds the iframe source:

```html
<iframe src="{{'/static/uploads/' + filename }}"
        alt="Uploaded Image"></iframe>
```

For `secrets/secret_cookie.txt`, the iframe points to `/static/uploads/secrets/secret_cookie.txt`. There is no need for `../`, an encoded traversal sequence, or a malicious image. The relevant file is already below the intended static root.

## Authentication depends on that file

The developer route reads the submitted cookie and the file:

```python
cookie = request.cookies.get("developer_secret_cookie")
correct = open(
    './static/uploads/secrets/secret_cookie.txt'
).read()
```

If the file is empty, the route writes a new SHA-256 value derived from random bytes. It then reads the file again and compares its contents with the cookie. On a match, it rotates the value and returns the challenge flag.

The random value is not predictable from the source. Its generation is simply irrelevant once an unauthenticated visitor can read it. The same string serves as both a stored secret and the complete authorization credential.

## Solution sequence

The repository writeup describes three steps. First, request `/developer` with an arbitrary cookie so the empty file is initialized. Second, load `/render/secrets/secret_cookie.txt` and read the displayed value. Third, submit that value as `developer_secret_cookie` when requesting `/developer` again.

The initial request matters only when the file is empty. Reading an empty file would not produce the initialized secret that the comparison later uses. The second request exposes the current value through the iframe's static resource. The final request uses it before a successful access rotates it.

> [!NOTE]
> Rotation after success limits reuse of an old cookie. It does not repair a public read path to the current value. Another read can expose the replacement credential.

The README records a challenge flag for this sequence. This article relies on that supplied writeup and the matching application behavior. It does not report a new connection to the original challenge instance.

## Distinguishing the issues

The upload function also uses `name.split('.')[1]` to select an extension. That is fragile for names with missing or repeated dots, but it is not required for the documented solve. Likewise, HTML escaping protects the template from some forms of markup injection; it does not provide file authorization.

This distinction keeps the analysis focused. The vulnerable boundary is between private server state and public static resources. An attacker-controlled rendering path is a convenient route to that resource, while the location of the credential makes the disclosure possible in the first place.

## Remediation

> [!FIX]
> Store secrets outside every static or upload directory. Use an authenticated server-side session for the developer page and enforce authorization before returning protected information.

The rendering route should resolve only application-issued upload identifiers, not arbitrary nested paths. A file's extension also should not decide whether it contains sensitive information. A deployment check can enumerate public routes and confirm that configuration, tokens, credentials, and session files are unreachable through static serving.

Keeping uploaded content on a separate storage boundary reduces accidental exposure, but it does not replace authorization. The application should know which files are public and which user, if any, can access each private file.

## Sources

- [Application routes](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/scriptCTF/2025/Web/Renderer/app.py)
- [Rendering template](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/scriptCTF/2025/Web/Renderer/templates/display.html)
- [Original repository writeup](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/scriptCTF/2025/Web/Renderer/README.md)
