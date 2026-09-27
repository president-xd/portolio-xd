---
title: "Wizard Gallery: upload traversal and image processing"
description: "How overwriting a source image and clearing its cached preview exposes a local file through ImageMagick."
category: "Web security"
event: "scriptCTF 2025"
color: "violet"
symbol: "◇"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/scriptCTF/2025/Web/Wizard-Gallery"
tags: ["Path traversal", "ImageMagick", "File disclosure"]
order: 104
---

## Overview

Wizard Gallery accepts image uploads and generates a smaller version of its logo on demand. The supplied writeup combines an unsafe upload path with the image-processing issue documented there as CVE-2022-44268. The result is a processed PNG containing data from a local challenge file.

Three application behaviors make the chain work: the upload retains a client-supplied path, the resizing operation reads an overwritable source image, and a rejected upload can remove the cached resized image. The documented outcome is file disclosure. It does not require replacing the application code or obtaining command execution.

## Validation and saving disagree

The file validator extracts the basename before checking the extension. A value such as `../logo.png` therefore passes the same extension check as `logo.png`. The save operation then uses the original filename:

```python
original_filename = file.filename
file_path = os.path.join(
    app.config['UPLOAD_FOLDER'], original_filename
)
file.save(file_path)
```

Joining paths does not remove a `..` component. In the supplied directory layout, the filename `../logo.png` points from the upload directory to the application's logo file. The extension restriction still applies, so this does not imply that any filename or executable extension is accepted.

| Stage | Application behavior |
| --- | --- |
| Extension check | Evaluates the basename |
| Save operation | Retains the original path |
| Image conversion | Reads the logo outside the upload directory |
| Cache handling | Reuses the small logo until that file disappears |

## The processing trigger

The `/logo-sm.png` route generates the small image only when its cached output is absent:

```python
logo_sm_path = os.path.join(
    app.config['UPLOAD_FOLDER'], 'logo-sm.png'
)
if not os.path.exists(logo_sm_path):
    os.system(
        "magick/bin/convert logo.png -resize 10% "
        + logo_sm_path
    )
```

The conversion command's input is a fixed filename. The relevant control is over the file contents at that location. The repository README identifies the bundled ImageMagick version as `7.1.0-49 beta` and describes preparing a PNG whose metadata causes the vulnerable processing step to embed a requested local file.

Those version and vulnerability details come from the supplied challenge writeup. This article does not claim that current ImageMagick releases or arbitrary image processors share the same behavior.

## Cache invalidation completes the chain

Overwriting `logo.png` is insufficient if `uploads/logo-sm.png` already exists. The route would serve that old output without running the converter again.

The application clears files from the upload directory when the submitted filename contains no dot, or when its basename has a blocked extension. The original solution uses a blocked extension after replacing the source logo. Removing the cached output makes the next request to `/logo-sm.png` enter the conversion branch. An unsupported extension outside the blocked list is rejected without this cleanup.

> [!WARNING]
> Deleting every upload in response to one rejected file creates a separate availability problem. A validation failure should not erase unrelated users' files.

The supplied sequence is therefore: prepare the challenge PNG, upload it with the traversal filename, trigger the upload cleanup, request the resized logo, and inspect the returned PNG metadata. The writeup shows a `Raw profile type` text chunk whose hexadecimal bytes decode to the local test flag.

## Result and limits

The README's displayed value, `scriptCTF{TEST123}`, is explicitly a test example. It also states that the challenge flag is generated per user. That placeholder must not be presented as a recovered production flag.

The chain requires the source image to be writable, the converter to process the relevant metadata, and the output to remain retrievable. Removing any one of those conditions interrupts this path. No live exploit was executed for this article, and the included evidence is the source and original writeup stored in the repository.

## Remediation

> [!FIX]
> Generate server-side upload names, enforce destination containment, and keep application assets outside the upload process's write permissions. Update the image processor and restrict its access to local files.

Image conversion should run with only the files and capabilities it needs. Strip unnecessary metadata and use an appropriate processing policy as additional controls. Rejected files should produce a bounded error response. Cached assets should be invalidated through a deliberate application operation instead of an upload-validation side effect.

## Sources

- [Upload and logo routes](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/scriptCTF/2025/Web/Wizard-Gallery/main.py)
- [Original writeup and test output](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/scriptCTF/2025/Web/Wizard-Gallery/README.md)
