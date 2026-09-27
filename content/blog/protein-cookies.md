---
title: "Protein Cookies: SHA-512 length extension"
description: "How a secret-prefix hash and duplicate cookie parameters allow the challenge login state to be changed."
category: "Cryptography"
event: "Hack The Box"
color: "mint"
symbol: "H"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/HTB/Challenges/Crypto/protein_cookies"
tags: ["SHA-512", "Length extension", "Session security"]
order: 3
---

## Overview

Protein Cookies stores login state in a client cookie. The cookie includes a query-string payload and a signature. The server computes that signature with `SHA512(secret + payload)`, using a 16-byte secret. This construction allows a length extension attack: a valid digest can be continued to authenticate extra bytes without knowing the secret.

The application then parses duplicate query parameters by keeping the last value. Appending `&isLoggedIn=True` changes the final login decision while preserving the original signed prefix.

## Cookie structure

The model creates a guest payload with `isLoggedIn=False`. Its return value is a period-separated pair:

```text
base64(payload).base64(hex(SHA512(secret || payload)))
```

The signature is a Base64 encoding of the digest's hexadecimal text. It is not the Base64 encoding of the raw 64-byte digest. Keeping this distinction clear is necessary when constructing a compatible replacement cookie.

The relevant model code is:

```python
secret = os.urandom(16)

def create(payload, secret=secret):
    return signature.encode(
        hashlib.sha512(secret + payload).hexdigest()
    )
```

The secret is random, but randomness does not repair the use of a plain prefix hash as a message authentication code. SHA-512 exposes the final chaining state in its digest. That state is sufficient to continue hashing additional complete blocks if the attacker also accounts for the original padding and length.

## Extending the message

Let $S$ be the secret, $M$ the guest payload, and $A$ the appended parameter. The original signature is:

$$
T = \operatorname{SHA512}(S \parallel M)
$$

The forged payload contains the original message, the padding that SHA-512 added after the secret and message, and the new parameter:

$$
M' = M \parallel \operatorname{pad}(S \parallel M) \parallel A
$$

The server prepends its secret when checking this payload. The attacker resumes hashing from the state encoded by $T$, giving a matching digest for that complete byte sequence.

The repository solution knows the secret length from the supplied source. It calculates SHA-512 padding for `16 + len(msg)`, decodes the digest into eight 64-bit state words, and continues hashing the appended data:

```python
append_msg = b'&isLoggedIn=True'
original_len = 16 + len(msg)
padding = get_padding(original_len)
total_len = original_len + len(padding)

sha = SHA512(state=h_vals, count=total_len * 8)
sha.update(append_msg)
new_sig = sha.hexdigest()
```

> [!TIP]
> The custom SHA-512 implementation counts processed bits. Passing a byte count instead would produce the wrong final length field and an invalid signature.

## Why parsing accepts the change

The signed bytes still begin with the guest payload. The attack does not need to erase its original `False` value. After verifying integrity, the server uses this expression:

```python
{
    k: v[-1]
    for k, v in urlparse.parse_qs(decoded_payload).items()
}.get('isLoggedIn', '') == 'True'
```

The appended ampersand starts a new parameter after the binary padding. `parse_qs` produces multiple values for the repeated key, and `v[-1]` selects the final `True`. The cryptographic construction permits the suffix; the parser gives that suffix the required meaning. Both behaviors are necessary for this specific login bypass.

## Result and limitations

The solution requests `/program` with the forged `login_info` cookie and saves a successful response as `flag.pdf`. The route source confirms that an accepted login reaches `send_file('flag.pdf')`. This is the expected challenge result supported by the code, not a claim that a live server was contacted for this article.

The secret's value remains unknown. If its length were unavailable, the continuation would need a correct length candidate. Cookie decoding also needs to preserve the padding bytes exactly. Replacing them with text escapes such as the four characters `\x80` would change the authenticated message.

## Remediation

> [!FIX]
> Use HMAC with a standard library, or a maintained session implementation. Reject duplicate security-sensitive fields and check authorization from trusted server state.

HMAC changes the construction rather than merely choosing a longer secret. Canonical serialization and strict parsing make the signed representation unambiguous. Authorization tests should cover repeated keys, malformed Base64, binary input, and modified signatures so that decoding differences cannot silently change the login decision.

## Sources

- [Session and signature model](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/HTB/Challenges/Crypto/protein_cookies/challenge/application/models.py)
- [Protected route](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/HTB/Challenges/Crypto/protein_cookies/challenge/application/blueprints/routes.py)
- [Length extension solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/HTB/Challenges/Crypto/protein_cookies/solution.py)
