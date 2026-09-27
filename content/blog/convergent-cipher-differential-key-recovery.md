---
title: "Convergent Cipher: separating a 48-bit key into two searches"
description: "Using two chosen plaintexts to cancel output whitening and test each 24-bit key half independently."
category: "Cryptography"
event: "FlagYard Competitive Labs"
color: "violet"
symbol: "XOR"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/FlagYard/Competitive_Labs/Competitive_Crypto/Convergent_Cipher"
tags: ["Differential analysis", "Custom cipher", "Key recovery"]
order: 309
---

## Overview

Convergent Cipher uses a six-byte key and encrypts six-byte messages. The key is split into two three-byte halves. Each plaintext half is XORed with its corresponding key half, transformed independently, and finally XORed with a six-byte mask derived from SHA-256 of the full key.

The service permits two encryption requests before asking for the key. Two carefully related plaintexts cancel the final mask and expose separate equations for each 24-bit key half. The hash joins the halves only at the final verification stage.

## Understand the round structure

The substitution function interprets three bytes as an integer, computes its multiplicative inverse modulo $2^{24}+43$, and reduces the result to 24 bits. Denote this function by $S$.

For key halves $k_0$ and $k_1$, the encryption operation is:

$$
C=\left(S(P_0\oplus k_0)\;\Vert\;S(P_1\oplus k_1)\right)
\oplus H(K),
$$

where $H(K)$ is the first six bytes of SHA-256. Both substitutions are independent before this final XOR. There is no round that mixes one input half into the other half's nonlinear calculation.

The complete key has $2^{48}$ possibilities. Searching it directly would ignore the separable structure exposed by the two queries.

## Choose the two plaintexts

The repository uses these six-byte inputs:

```text
000000000000
000001000001
```

Each half changes by one in its least significant bit. XOR the two returned ciphertexts. Since the key remains the same, its hash-derived mask appears twice and cancels.

For either half, the resulting difference is:

$$
\Delta=S(k)\oplus S(k\oplus1).
$$

This expression depends only on one 24-bit key half. The left and right observed differences can be checked independently against the same substitution table or scan.

## Enumerate pairs efficiently

The map pairs every even value $x$ with its odd neighbor $x\oplus1$. Both possible keys produce the same XOR difference, so the repository visits only the even member of each pair and records both members when the difference matches.

```python
for x in range(0, 1 << 24, 2):
    difference = sub24(x) ^ sub24(x ^ 1)
    if difference == observed_left:
        left_candidates.extend((x, x ^ 1))
    if difference == observed_right:
        right_candidates.extend((x, x ^ 1))
```

There are $2^{23}$ pairs. Each pair requires substitution calculations for its two members, and one scan can compare against both observed differences. The repository splits that work across processes. Candidate collisions are expected, so a matching difference is only a filter, not proof of the full key.

## Recombine and verify

For each left and right candidate pair, serialize the halves as three-byte big-endian values. Compute the SHA-256 mask from the resulting six-byte key, then re-encrypt both original plaintexts using the complete algorithm.

Accept a candidate only if both reconstructed ciphertexts match exactly. This final step reconnects the halves through the actual key schedule and eliminates candidates that satisfy only the differential equations.

## Validation and edge cases

An offline fixture used the supplied encryption function with a fixed sample key. The two chosen plaintexts produced differences matching the substitution equation for both true key halves. The complete 24-bit scan was not rerun, and no fresh service result or runtime is claimed.

> [!WARNING]
> Zero has no modular inverse. The challenge raises an error when a substitution input is zero, while the repository scanner uses a zero placeholder. Recheck final candidates with the actual encryption behavior and reject non-invertible inputs.

The service also sets a 100-second alarm. Solver startup, data parsing, candidate scanning, and verification all consume that budget in a live challenge instance.

## Remediation

Use a standard authenticated cipher with a suitable key size. A cryptographic hash used as output whitening does not compensate for independent, small nonlinear branches. Multiple rounds, cross-branch diffusion, and key schedules require careful cryptographic design and analysis; combining familiar primitives in one custom round is insufficient.

## Source files

- [Cipher and two-query interface](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/FlagYard/Competitive_Labs/Competitive_Crypto/Convergent_Cipher/challenge.py)
- [Differential scan and exact verification](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/FlagYard/Competitive_Labs/Competitive_Crypto/Convergent_Cipher/solution.py)
