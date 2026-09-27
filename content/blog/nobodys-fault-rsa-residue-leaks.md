---
title: "nobodys_fault: recovering RSA primes from partial operations"
description: "Combining a signing operation modulo one prime and an encryption operation modulo the other to reconstruct an RSA signature."
category: "Cryptography"
event: "FlagYard Training Labs"
color: "blue"
symbol: "CRT"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/FlagYard/Training_Labs/Crypto/nobodys_fault"
tags: ["RSA", "GCD", "Chinese remainder theorem"]
order: 304
---

## Overview

The nobodys_fault service generates two 512-bit primes, $p$ and $q$, and their product $n$. Its verification operation uses the full RSA modulus. Its signing and encryption operations instead use the primes individually.

Those responses reveal multiples of the secret factors. Greatest common divisors across several samples isolate each prime. Once both are recovered, a signature can be constructed that satisfies the full-modulus check for the protected message.

This behavior comes from the supplied code. Despite the challenge name, the solution does not require a physical fault, a timing measurement, or an induced computation error.

## Compare the three operations

The service uses public exponent $e=65537$. It derives the signing exponent as $d_p=e^{-1}\bmod(p-1)$ and signs a SHA-256 message hash modulo $p$:

```python
d = pow(e, -1, p - 1)
sig = pow(h, d, p)
```

Encryption computes `pow(msg, e, q)`. Verification computes `pow(sig, e, n)` and compares the result with the full SHA-256 hash integer. The mismatch between the private operations and the verification modulus is the central problem.

## Recover the encryption modulus

For a known message integer $m$ and returned encryption value $c$, the definition gives:

$$
m^e-c \equiv 0 \pmod q.
$$

Every such difference is a multiple of $q$. Compute several differences and take their GCD. Extra factors shared by an initial pair may disappear when more independent samples are included.

The repository sends small byte values, corresponding to integers 2, 3, 4, and 5. Small bases limit the size of the first exponentiation. Once a running GCD candidate exists, subsequent differences can be computed modulo that candidate:

```python
difference = (pow(message, e, candidate) - ciphertext) % candidate
candidate = gcd(candidate, difference)
```

This is valid because reducing an integer modulo the current candidate does not change their greatest common divisor.

## Recover the signing modulus

The returned partial signature $s$ satisfies $s^e\equiv h\pmod p$. Consequently, $s^e-h$ is a multiple of $p$. Apply the same GCD method to several message hashes and their signatures.

The first signature-based difference can be large because its base may have hundreds of bits. The repository optionally uses `gmpy2` to make this step faster, then uses modular exponentiation for later samples. Its acceptance checks require a prime of the expected 512-bit length and reject a candidate equal to the other recovered factor.

## Construct a full signature

For the protected bytes `give_me_flag`, compute their SHA-256 integer $H$. Find the two correct signature residues:

$$
s_p=H^{e^{-1}\bmod(p-1)}\bmod p,
\qquad
s_q=H^{e^{-1}\bmod(q-1)}\bmod q.
$$

Combine them with the Chinese remainder theorem:

```python
t = ((sig_q - sig_p) * pow(p, -1, q)) % q
signature = (sig_p + p * t) % (p * q)
assert pow(signature, e, p * q) == H
```

The service compares the exponentiation result with the hash integer directly. Its SHA-256 hash occupies at most 256 bits, while each prime occupies 512 bits, so the hash is below the full modulus. That size relationship makes the equality check consistent with reconstruction from the two prime residues.

Both exponent inverses must exist. The source checks the inverse modulo `p - 1` during setup, but does not check `q - 1`. If that second inverse is undefined for an instance, this CRT construction cannot be applied unchanged.

The final assertion models the application's verification condition. It is a necessary check before treating candidate factors or signatures as correct.

## Validation and limits

An offline fixture with smaller deterministic primes reproduced both GCD recoveries and the CRT signature calculation. The reconstructed signature passed the full-modulus equation. This validates the arithmetic while avoiding any request to the original endpoint.

> [!NOTE]
> The challenge file contains a placeholder flag. Its presence proves the success branch's format, not the secret value of a deployed instance.

## Remediation

Use standard RSA signing and encryption implementations with suitable encoding schemes. Never expose a single-prime intermediate from a CRT calculation. A signer should verify its completed signature against the public key before returning it. Remove raw modular arithmetic endpoints and separate keys by purpose. Fixing only the comparison would not undo prime factors already disclosed by prior responses.

## Source files

- [RSA service operations](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/FlagYard/Training_Labs/Crypto/nobodys_fault/challenge.py)
- [GCD recovery and CRT solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/FlagYard/Training_Labs/Crypto/nobodys_fault/solution.py)
