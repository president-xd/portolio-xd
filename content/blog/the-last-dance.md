---
title: "The Last Dance: ChaCha20 nonce reuse"
description: "Recovering a reused keystream from a known message and using it to decrypt the challenge flag."
category: "Cryptography"
event: "Hack The Box"
color: "violet"
symbol: "⊕"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/HTB/Challenges/Crypto/the-last-dance"
tags: ["ChaCha20", "Nonce reuse", "Known plaintext"]
order: 2
---

## Overview

The Last Dance encrypts a public message and a secret flag with ChaCha20. The key is generated randomly, but both encryption calls use the same nonce and start a fresh cipher instance. This repeats the keystream from its first byte. The supplied message provides enough known plaintext to recover the part of that stream needed for the flag.

The issue is in how the application uses the cipher. The solution does not recover the 256-bit key or identify a weakness in ChaCha20 itself. It combines bytes that the challenge already exposes.

## Relevant source

The encryption helper creates a new object for every message:

```python
def encryptMessage(message, key, nonce):
    cipher = ChaCha20.new(key=key, nonce=iv)
    ciphertext = cipher.encrypt(message)
    return ciphertext
```

The helper accepts `nonce`, but reads the global `iv`. In this program both calls pass that same value anyway. Renaming the variable alone would therefore leave the vulnerability in place. The significant behavior is that the two independent cipher objects share the key, nonce, and initial stream position.

The main function generates one key and IV, encrypts the known message, then encrypts the flag. It writes the IV and both ciphertexts as hexadecimal strings. Hex encoding changes how the bytes are represented, not their security properties.

## Recovering the stream

For a stream cipher, encryption combines plaintext $P$ with keystream $K$ using XOR:

$$
C = P \oplus K
$$

Since XORing a byte with itself gives zero, a known plaintext and its ciphertext reveal the corresponding keystream bytes:

$$
K = C_{message} \oplus P_{message}
$$

The flag was encrypted with the same stream prefix. Its plaintext is therefore:

$$
P_{flag} = C_{flag} \oplus K
$$

The repository solution implements these operations directly:

```python
keystream = bytes(
    c ^ p for c, p in zip(ciphertext_msg, plaintext_msg)
)
flag = bytes(
    c ^ k for c, k in zip(ciphertext_flag, keystream)
)
```

The exact known message matters. Spaces, punctuation, and apostrophes are bytes too. Changing any of them changes the recovered stream at the same position. The plaintext in the solution is copied from the source instead of guessed from the ciphertext.

## Length and alignment checks

Python's `zip` stops at the shorter input. That behavior is convenient here, but it can hide an incomplete recovery. Before interpreting the output, check that the known message has at least as many bytes as the flag ciphertext. Also check that the message and its ciphertext are aligned at byte zero.

If only the first 20 bytes of a message were known, only the matching 20 stream bytes would be recovered. Likewise, a known fragment at another offset would reveal the stream at that offset. Reusing a nonce is still dangerous, but it does not make every unknown byte immediately available without additional information.

> [!NOTE]
> A recovered keystream segment is tied to this key, nonce, and position. It is not a replacement for the encryption key and does not decrypt messages using different nonces.

## Result and evidence

The repository contains the encryption source, the ciphertext values, and a solution that prints the recovered plaintext. These files support the complete bytewise recovery described above. No service connection or live target is required for this challenge, and no remote execution result is claimed here.

A useful correctness check is to XOR the recovered flag with the same stream segment and compare the result with the original flag ciphertext. This checks the transformation and alignment. It does not provide independent proof of a guessed plaintext, which is why the known message should come from the supplied source.

## Remediation

> [!FIX]
> Assign a unique nonce to each message under a given key. Store the nonce with the ciphertext and use a standard authenticated encryption construction such as ChaCha20-Poly1305.

Nonce uniqueness must survive restarts and concurrent workers. Random generation can be appropriate when used with a supported nonce size and a suitable usage limit. A counter also needs persistent state so it cannot repeat after a process restarts. Authentication addresses a separate requirement: it lets the recipient reject modified ciphertext instead of processing altered plaintext.

## Sources

- [Encryption source](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/HTB/Challenges/Crypto/the-last-dance/source.py)
- [Repository solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/HTB/Challenges/Crypto/the-last-dance/solution.py)
