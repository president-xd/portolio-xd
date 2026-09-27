---
title: "Quill: shell expansion through OCR output"
description: "Tracing drawn text through image conversion, OCR, and an unsafe shell command."
category: "Web security"
event: "BlackHat MEA 2025 Finals"
color: "blue"
symbol: "$()"
source: "https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Finals/Day-2/Web/quill/solution.py"
tags: ["Node.js", "OCR", "Shell injection", "WebSockets"]
order: 203
---

## Challenge overview

Quill accepts drawings over a WebSocket connection. The server renders the submitted points as an SVG, converts that image to PNG, and runs OCR to extract text.

The `deep-etch` action writes the recognized text into a public file. Instead of using a file-writing API for that final operation, the application builds a shell command. This creates a trust boundary between user-controlled image content and shell syntax.

The repository solution draws the text `$DYN_FLAG` and then requests the generated file. Its success depends on the OCR engine preserving the intended characters.

## Data flow

The service supports two message types. `etch` returns OCR text directly. `deep-etch` performs the same conversion, then creates a filename in the static text directory.

The drawing passes through several representations:

1. Coordinate strings supplied in the WebSocket message.
2. Polyline elements in an EJS-generated SVG.
3. PNG bytes produced by the SVG renderer.
4. A text string produced by Tesseract.
5. A command executed by the operating system shell.

Image rendering and OCR do not make the final string trustworthy. They transform attacker-influenced input into another representation.

## The unsafe command

The critical code removes a small set of characters and interpolates the result:

```javascript
command = `echo "${text.replace(/['" \n]/g, "")}" | tee ${filepath}`;
```

It then passes that command to `cp.exec`. Removing spaces, quotes, and line feeds does not disable shell expansion. The remaining text is placed inside double quotes, where an expression such as `$DYN_FLAG` is still interpreted by the shell.

This means the application can write the environment variable's value into the output file even though the OCR result itself only contains its name. The distinction matters when checking the response: the `ocr-write` message includes the original recognized text and a filename, while the file contains the output after shell interpretation.

## Repository approach

The solution constructs a small vector alphabet for the characters in `$DYN_FLAG`. It turns each character into polylines, packages those points in a `deep-etch` message, and waits for an `ocr-write` response.

When a filename is returned, the solution retrieves `/text/<filename>`. That location is reachable because Express serves the static directory containing the generated text folder.

The implementation retries a small number of times. OCR can confuse punctuation, split characters, or fail to recognize the drawing. Those are reproduction constraints, not evidence that the shell operation is safe.

> [!WARNING]
> The solution also reads a flag-shaped value from the local Compose file as a fallback. That file explicitly contains a fake flag. Printing it does not demonstrate successful remote extraction.

## Result and validation scope

The source establishes that OCR text reaches `cp.exec` and that dollar-sign expansion survives the filter. The supplied solution expresses an end-to-end attempt, but the repository does not contain a response transcript showing the actual recognized text and resulting file.

A careful local validation records both values separately: the OCR response and the public file body. The former tests whether the drawing was read correctly. The latter tests whether the shell expanded the variable. Treating either one as a substitute for the other can hide a failed step.

The server removes text files periodically, so a delayed retrieval can also fail after command execution has already completed.

## Fix

Use `fs.promises.writeFile` to save text directly. The server already uses that API elsewhere in the conversion pipeline, so shell execution is unnecessary for this task.

Keep generated output outside public directories unless public retrieval is required. If files must be served, define ownership, expiry, and access rules explicitly. Those controls limit exposure, but the primary repair is to prevent OCR output from becoming shell program text.

## Sources

- [WebSocket actions, OCR pipeline, and shell command](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Finals/Day-2/Web/quill/src/index.js)
- [SVG template](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Finals/Day-2/Web/quill/src/views/svg.ejs)
- [Repository drawing and retrieval solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Finals/Day-2/Web/quill/solution.py)
- [Compose file with a fake flag](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Finals/Day-2/Web/quill/docker-compose.yml)

