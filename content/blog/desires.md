---
title: "Desires: archive extraction and session trust"
description: "Tracing an archive write into session storage through predictable identifiers and a failed login."
category: "Web security"
event: "Hack The Box"
color: "blue"
symbol: "↗"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/HTB/Challenges/Web/desires"
tags: ["Archive extraction", "Sessions", "Authorization"]
order: 102
---

## Overview

Desires combines a Go web service, a Node authentication service, Redis, and JSON session files. Its solution joins several issues: an uploaded archive can place content in session storage through a symbolic link, session filenames depend on the current second, and the login handler updates Redis before checking the password.

The authorization middleware introduces another weakness. It checks that a session cookie is present, but it does not compare that cookie with the session identifier retrieved from Redis. The final role comes from a JSON file selected by the username's Redis entry.

## Session creation order

The login handler calculates a SHA-256 digest of the Unix timestamp:

```go
sessionID := fmt.Sprintf("%x", sha256.Sum256(
    []byte(strconv.FormatInt(time.Now().Unix(), 10)),
))
err := PrepareSession(sessionID, credentials.Username)
user, err := loginUser(credentials.Username, credentials.Password)
```

`PrepareSession` stores the username-to-session mapping in Redis. Password verification happens afterwards. A rejected login therefore still changes the Redis entry, but does not create a legitimate replacement session file.

Hashing a timestamp does not make it unpredictable. Anyone who knows the approximate server time can calculate the same small set of candidate identifiers. The repository solution targets a particular upcoming second and computes its hash in advance.

## Archive extraction reaches another trust boundary

An authenticated user can upload an archive. The application saves it under a generated filename, then calls `archiver.Unarchive` to extract its members into the user's files directory. A safe outer filename does not make the archive's internal paths safe.

The solution creates two related ZIP entries:

| Entry | Intended effect |
| --- | --- |
| `sessions` symbolic link | Point to `/tmp/sessions` |
| `sessions/<username>/<predicted-id>` | Write JSON through that link |

The second entry contains a user record with `role` set to `admin`. The supplied extraction path does not establish a separate security boundary around session storage. The solution relies on the extractor following the archive-created symbolic link while writing the later member.

> [!NOTE]
> This chain depends on the extraction behavior of the supplied environment. The repository pins `github.com/mholt/archiver/v3` at version `3.5.0`; the article does not assume every archive library handles these entries identically.

## Connecting the file to a session

The repository solution creates two challenge accounts. One provides legitimate access to the upload feature. The other is used as the username for the prepared session file and subsequent failed login.

After uploading the archive, the script waits for its chosen timestamp and submits the second account with an incorrect password. If the request reaches the login handler during the predicted second, Redis now points at the file prepared by the archive. Authentication fails, but the session mapping has already changed.

The session loader then reads the selected file:

```go
sessionID, err := utils.RedisClient.Get(username)
sessionJSON, err := os.ReadFile(
    filepath.Join("/tmp/sessions", username, sessionID),
)
```

The middleware takes `username` from a cookie. Although it also reads the `session` cookie, it only rejects an empty value. It never proves that the submitted session token matches the server's active token. The admin handler trusts the loaded record's `Role` field and renders the flag when that value equals `admin`.

## Reliability and evidence

The script uses one predicted timestamp, so clock skew or network delay can make Redis point to another filename. Its comments acknowledge this timing requirement. A failed attempt is not evidence that the file write was prevented; it may mean that the final mapping selected a different file.

The supplied solution searches the admin response for an `HTB{...}` flag. The handler source supports that expected outcome. No captured successful response is included in this analysis, and no live service was contacted. The useful finding is the complete trust path from archive members to role-bearing session data.

## Remediation

> [!FIX]
> Authenticate first, then create a random session token and store the session. Resolve the exact submitted token during every request, and keep session storage outside the upload process's write permissions.

Archive processing also needs member-level checks. Reject symbolic links when they are unnecessary, reject absolute and escaping paths, and ensure each opened destination remains within the extraction root. Session identity and role should not be selected by a client-provided username alone. A regression test should confirm that failed logins leave valid sessions unchanged and that archive uploads cannot modify authentication data.

## Sources

- [HTTP handlers and middleware](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/HTB/Challenges/Web/desires/challenge/service/services/http.go)
- [Session storage](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/HTB/Challenges/Web/desires/challenge/service/services/sessions.go)
- [Repository solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/HTB/Challenges/Web/desires/solution.py)
