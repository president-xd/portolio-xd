---
title: "Go Brr: authentication bypass through JSON and XML parsing"
description: "How an XML decoder reads an admin field from a JSON request forwarded by Flask."
category: "Web security"
event: "BlackHat MEA 2025 Qualifiers"
color: "blue"
symbol: "{}"
source: "https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Qualification/Web/Go_Brr/solution.py"
tags: ["Go", "Flask", "Parser confusion", "Authentication"]
order: 1
---

## Challenge overview

Go Brr connects a Flask application to a Go authorization service. The public endpoint accepts JSON containing a username and password. Flask forwards that object to Go and creates an admin session when the service returns the exact JSON string `"Authorized"`.

The weakness is a disagreement about the request format. Flask treats the body as JSON. Go attempts XML decoding first, even though Flask sends JSON. An embedded XML element can therefore influence a field that the JSON decoder would ignore.

This analysis follows the application files and the repository solution. The flag shown as a fallback in the application is test data, so it is not presented as a recovered competition flag.

## Request handling

The Flask handler checks that both expected keys exist:

```python
data = request.get_json() or None
if data is None or not "username" in data or not "password" in data:
    return "Invalid data format (not a valid JSON schema)", 400
check = requests.post(auth_service_url, json=data).text
```

This check establishes the shape of the JSON object, but it does not constrain the contents of either value. A username can contain angle brackets, a colon, and other characters meaningful to a different parser.

The Go service reads the raw body and calls `xml.Unmarshal`. It falls back to `json.Unmarshal` only if XML decoding reports an error. The `Content-Type` header does not select the decoder.

## The field that changes authorization

The relevant Go structure is:

```go
type User struct {
    Username string `json:"username" xml:"username"`
    Password string `json:"password" xml:"password"`
    IsAdmin  bool   `json:"-" xml:"-,omitempty"`
}
```

The JSON tag excludes `IsAdmin` from JSON input. The XML tag is different: adding `,omitempty` means this is not the exact ignore tag `"-"`. The repository solution uses an element whose local name is `-` to target that field.

Its username value contains the following XML:

```xml
<User><A:->true</A:-></User>
```

The prefix `A:` is part of the parser behavior used by this challenge. It lets the decoder encounter the local element name expected by the field tag. The surrounding JSON bytes do not prevent this particular XML decoding path from finding the embedded element.

> [!NOTE]
> The issue is specific to the actual decoder and field tags. It does not mean every XML parser accepts arbitrary JSON or that every namespace prefix behaves this way.

## Authorization result

The repository solution submits the embedded XML as the username and an ordinary password value. If decoding sets `IsAdmin` to true, Go returns `"Authorized"`. Flask then stores `session['is_admin'] = True`.

The next request uses the same session to visit `/admin`. That handler checks the session value before reading `DYN_FLAG`. The session cookie is a consequence of the authorization decision. The approach does not require guessing Flask's secret key or editing the signed cookie.

A useful local reproduction checks the full chain: the forwarded bytes, the decoded Go structure, the service response, and the subsequent Flask session. Seeing a successful first response alone is less conclusive than confirming the protected route accepts the same session.

## Fix

Choose one documented format for the internal endpoint and reject requests that do not match it. Decode JSON as JSON without an XML fallback. Keep authorization fields out of request-bound structures and derive privileges from trusted account records.

If XML support is required elsewhere, use the exact ignore tag for fields that must never come from input, and test the actual serialized request against both supported decoders. Schema checks at one layer are insufficient when another layer assigns different meaning to the same bytes.

## Sources

- [Flask request forwarding and admin session](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Qualification/Web/Go_Brr/app.py)
- [Go decoder order and field tags](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Qualification/Web/Go_Brr/app.go)
- [Repository solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Qualification/Web/Go_Brr/solution.py)

