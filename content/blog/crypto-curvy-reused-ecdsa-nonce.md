---
title: "crypto-curvy: recovering an ECDSA key from a repeated nonce"
description: "Using two signatures with the same nonce to recover the private scalar and sign the challenge's protected message."
category: "Cryptography"
event: "ARENA"
color: "violet"
symbol: "ECC"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/ARENA/Crypto/crypto-curvy"
tags: ["ECDSA", "Nonce reuse", "Elliptic curves"]
order: 303
---

## Overview

The crypto-curvy service signs messages using a P-521 curve and SHA-512. It refuses to sign text containing a protected phrase. The flag operation asks for the exact signature the service would generate for that phrase.

The nonce `k` is created once outside the signing function and reused for every message. Two permitted signatures are enough to recover both that nonce and the private signing scalar. The protected-message filter does not prevent the resulting signature calculation.

## Locate the reused value

The setup chooses the nonce and private scalar before entering the menu loop:

```python
k = randint(1, E.order() - 1)
d = randint(1, n - 1)
```

Each signing call computes the same point $Q=kG$, takes $r=Q_x\bmod n$, and calculates:

$$
s=k^{-1}(h+rd)\bmod n.
$$

Here $h$ is the integer SHA-512 hash of the message, and $n$ is the base point's order. Arithmetic involving $k$, $r$, $s$, and $d$ takes place modulo that order. The curve's coordinate field uses a different modulus, $p$.

Confusing these two moduli would break the recovery even if the overall attack idea were correct. The repository solution copies the order from the challenge and uses it consistently for the signature equations.

## Recover the nonce

Request signatures for two different permitted messages. Their hashes are known because the input bytes and the hash function are public. With the same nonce and private key:

$$
s_1-s_2=k^{-1}(h_1-h_2)\bmod n.
$$

Rearranging gives:

$$
k=(h_1-h_2)(s_1-s_2)^{-1}\bmod n.
$$

The two signatures should have matching $r$ values. In this source that follows directly from reusing the same `k`. The denominator must be invertible; the solution rejects a zero difference instead of continuing with invalid arithmetic.

## Recover the signing scalar

Substitute the recovered nonce into either signature equation:

$$
d=(s_1k-h_1)r^{-1}\bmod n.
$$

The repository expresses those calculations directly:

```python
delta_s = (s1 - s2) % n
k = ((m1 - m2) * pow(delta_s, -1, n)) % n
d = ((s1 * k - m1) * pow(r1, -1, n)) % n
```

This recovers a signing secret, not merely a relationship between two messages. The service's substring restriction only controls what its signing endpoint returns. It cannot limit signatures computed after the key has been recovered.

The message hashes must use the exact bytes signed by the endpoint. Python's `input()` removes the line ending before `msg.encode()` is hashed. A local calculation that includes the transport newline would therefore use a different hash. Compare the reconstructed signatures with both collected pairs before calculating the protected one.

## Match the protected-message check

The protected phrase is `IdkJusTcalculateHash`. Hash those exact bytes with SHA-512, then evaluate the same signing equation using the recovered values.

The challenge does not use a general ECDSA verification routine for this step. It recomputes its own `r` and `s` and compares both integers with the submitted pair. Retaining the original nonce therefore matters: it produces the exact pair this endpoint expects, not merely another valid ECDSA signature for the message.

## Validation and limits

An offline test reused the repository's pure Python curve arithmetic to create two synthetic P-521 signatures with a chosen nonce and private scalar. The recovery equations returned those exact values. The test did not connect to the original service or claim a new flag response.

> [!NOTE]
> Repeated `r` values are useful evidence, but the source is what establishes exact nonce reuse here. Handle inverses and signature input checks explicitly when reproducing the calculation.

## Remediation

Use a maintained signature library with a correct per-message nonce strategy. Do not store a signing nonce as service-wide state. Review key and nonce generation together, remove custom signing arithmetic, and rotate any key whose nonce was reused across distinct message hashes. Changing the protected phrase would leave the exposed private scalar usable.

## Source files

- [Challenge signer and flag check](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/ARENA/Crypto/crypto-curvy/challenge.sage)
- [Repository key-recovery solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/ARENA/Crypto/crypto-curvy/solution.py)
