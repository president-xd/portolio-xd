---
title: "Tamper Detection System: GCM nonce reuse and a verification oracle"
description: "How repeated GCM nonces expose authentication algebra and enable ciphertext recovery in a CTF service."
category: "Cryptography"
event: "BlackHat MEA 2025 Finals"
color: "mint"
symbol: "⊕"
source: "https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Finals/Day-1/Crypto/tamper_detection_system/solution.py"
tags: ["AES-GCM", "Nonce reuse", "GHASH", "Oracle"]
order: 202
---

## Challenge overview

Tamper Detection System uses AES-GCM for the flag and two messages supplied by the user. It generates the key and nonce once, then reuses both for every encryption in that process.

The service reveals the flag ciphertext and tag. For the two user messages, it returns only authentication tags. It then offers a verification function that accepts an associated-data value and a length, while retaining the second message's ciphertext and tag.

The repository solution combines these features. It first recovers GCM's authentication subkey, then uses the verification result to recover bytes of the hidden second ciphertext.

## Reused inputs

The source creates its cryptographic state outside the individual operations:

```python
nonce = get_random_bytes(12)
key = get_random_bytes(32)
flag_ciphertext, flag_tag = encrypt(FLAG, key, nonce, b"")
```

The same key and nonce are passed to both later calls to `encrypt`. GCM consequently repeats its counter-mode keystream and its tag mask.

For this analysis, write a tag as $T=E_K(J_0)\oplus GHASH_H(A,C)$. Reusing the nonce repeats $E_K(J_0)$. XORing tags removes that mask and leaves a relation involving GHASH.

## Recovering the authentication subkey

The two chosen messages are 32 bytes long. They differ only in one byte of the second block. Because their counter keystream is identical, their ciphertext difference equals their known plaintext difference.

For equal-length two-block messages without associated data, the first ciphertext block and final length block cancel in the tag difference. The remaining relation is:

$$
\Delta T = \Delta C_2 \cdot H^2.
$$

All multiplication here is in GCM's binary field. The solution divides by the nonzero block difference and takes a field square root to recover $H$. Ordinary integer division or modular arithmetic over an unrelated prime would produce the wrong result.

The known flag ciphertext then allows calculation of its GHASH value. XORing that with the flag tag recovers the repeated tag mask.

## Turning verification into a byte test

The oracle evaluates:

```python
print(query(ciphertext[:length], aad, key, tag, nonce))
```

Here, `ciphertext` and `tag` still refer to the second chosen message. The user controls the truncation length and associated data, but does not directly receive that ciphertext.

For each candidate next byte, the solution constructs a one-block associated-data value that makes the candidate prefix's GHASH equal the fixed target value. GHASH is linear in that associated-data block once $H$ is known.

The oracle returns true when the submitted associated data compensates for the actual stored prefix. Repeating this process recovers the hidden ciphertext one byte at a time.

> [!NOTE]
> The Boolean response is not a generic AES decryption oracle. The attack needs nonce reuse, chosen-message tags, and this particular combination of controllable associated data with a retained tag.

## Decryption and limits

The solution recovers 32 bytes of the second ciphertext. XORing those bytes with the known second plaintext gives 32 bytes of counter keystream. That keystream decrypts the corresponding prefix of the flag ciphertext.

The supplied code stops after those 32 bytes. If a flag is longer, its remaining bytes are not recovered by this implementation. The repository does not include a captured service transcript, so the method and its length limit are more defensible than a claimed full remote flag.

## Fix

Ensure a nonce is never reused with the same GCM key. Enforce that rule at the component responsible for encryption, including retries and concurrent requests.

Authentication should cover a complete, well-defined message with its intended associated data. Avoid exposing interfaces that repeatedly reinterpret retained ciphertext and tags under arbitrary message lengths. Rate limits can reduce oracle volume, but they do not repair the loss of GCM security caused by nonce reuse.

## Sources

- [Encryption and verification service](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Finals/Day-1/Crypto/tamper_detection_system/server.py)
- [Field arithmetic and oracle recovery](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Finals/Day-1/Crypto/tamper_detection_system/solution.py)

