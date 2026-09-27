---
title: "EaaS: CBC bit flipping across email blocks"
description: "Changing two protected fields after encryption by controlling their positions in CBC blocks."
category: "Cryptography"
event: "scriptCTF 2025"
color: "mint"
symbol: "⊞"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/scriptCTF/2025/Crypto/EaaS"
tags: ["AES-CBC", "Bit flipping", "Input validation"]
order: 108
---

## Overview

EaaS encrypts a user-chosen password with AES-CBC and later accepts ciphertext as an email recipient list. The plaintext password cannot contain the user's assigned address or the privileged domain. The decrypted email, however, is accepted only when its final 16 bytes equal `@script.sorcerer`.

The solution places slightly altered versions of both required strings in selected plaintext blocks. After encryption, it flips two ciphertext bits to restore the strings during decryption. Because the ciphertext has no authentication tag, these changes reach the application's recipient checks.

## The trust boundary

The program creates separate encryption and decryption objects with the same key and IV. It encrypts the submitted password once, then accepts one encrypted email through the flag option. The password must be a multiple of 16 bytes and cannot include either forbidden byte string.

The later operation decrypts without authenticating the ciphertext:

```python
user_email = decrypt.decrypt(user_email_encrypted)
if user_email[-16:] != b"@script.sorcerer":
    print("You are not part of ScriptSorcerers!")
    exit(0)
send_email(user_email)
```

If the decrypted value contains commas, `send_email` splits it into recipient components. Any component equal to the generated user address sets `has_flag`, allowing the message to be read through the other menu option.

## CBC modification rule

For CBC decryption, plaintext block $P_i$ is computed as:

$$
P_i = D_K(C_i) \oplus C_{i-1}
$$

Changing a byte in $C_{i-1}$ therefore makes a predictable XOR change at the same position of $P_i$. It also corrupts the plaintext block corresponding to the modified ciphertext block. The payload layout has to tolerate that collateral damage.

The solution changes the first character of the assigned email with XOR `1`. It also changes `script` to `sbript`, because `c` and `b` differ by that same bit. These altered strings pass the initial substring restrictions.

## Block layout

The assigned address contains ten random lowercase letters followed by `@notscript.sorcerer`, giving 29 bytes. The constructed password is 80 bytes, or five AES blocks:

```python
payload = (
    b'0' * 16
    + b'a,'
    + modified_email
    + b',0000000000000000@sbript.sorcerer'
)
```

The first character of `modified_email` lands at offset two of plaintext block two. The altered `b` in the final domain lands at offset two of block five. This makes both corrections possible by flipping offset two in the preceding ciphertext blocks.

| Ciphertext change | Controlled plaintext effect | Collateral effect |
| --- | --- | --- |
| Block 1, byte 2 XOR `1` | Restore the email's first byte in block 2 | Corrupt block 1 |
| Block 4, byte 2 XOR `1` | Restore `script` in block 5 | Corrupt block 4 |

The intact comma immediately before the address and the intact comma immediately after it keep the target address as a complete recipient component. The corrupted blocks are placed outside that component and outside the final domain check.

## Result and implementation details

The script submits the modified ciphertext, requests the inbox, and reads the message body after the service reports it. The supplied server code explains why this sequence sets `has_flag`. This article does not claim a newly observed flag or an executed connection to the original challenge host.

> [!NOTE]
> The ciphertext's length stays unchanged. This attack uses predictable changes in CBC plaintext, so no padding oracle or key recovery is involved.

The original solution converts modified byte values through `hex(...)[2:]` and `bytes.fromhex`. That can fail for a one-digit hexadecimal value. `bytes([value ^ 1])` is a more reliable way to express the same byte operation without a text-encoding edge case. The algebraic attack does not depend on that formatting choice.

## Remediation

> [!FIX]
> Use authenticated encryption and reject altered ciphertext before processing plaintext. Treat authorization as server-side state instead of a property supplied through encrypted user input.

Validating a string before encryption does not guarantee that a later unauthenticated decryption contains that same string. The recipient parser also needs an explicit structured format and clear domain checks. A full address should be parsed and authorized as an address, rather than accepted because a larger byte sequence ends with a trusted suffix.

## Sources

- [Encryption and recipient logic](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/scriptCTF/2025/Crypto/EaaS/server.py)
- [Block placement and bit-flipping solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/scriptCTF/2025/Crypto/EaaS/solve.py)
