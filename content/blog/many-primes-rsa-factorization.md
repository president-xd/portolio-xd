---
title: "many_primes: factoring a large RSA modulus with small divisors"
description: "Recovering all 777 prime factors by trial division and validating the decrypted message against the supplied ciphertext."
category: "Cryptography"
event: "DreamHack Wargames"
color: "mint"
symbol: "RSA"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/DreamHack/Wargames/Crypto/many_primes"
tags: ["RSA", "Factorization", "Offline analysis"]
order: 302
---

## Overview

The many_primes challenge builds an RSA modulus from 777 distinct primes selected from a small interval. The resulting integer is large, but its factorization is accessible by testing every prime in that interval. The size of the product does not compensate for the small size of its individual factors.

The repository contains the generator, the complete public output, and both Python and Sage solution files. The Python solution uses trial division, so recovering the factors does not depend on reproducing Sage's random selection.

## What the generator reveals

The relevant construction is short:

```python
set_random_seed(777)
p = list(prime_range(11, 8296))
primes = sample(p, 777)
n = prod(primes)
phi = prod(p - 1 for p in primes)
e = 65537
```

The sampled values are distinct because `sample` selects without replacement. Every factor is at least 11 and smaller than 8296. The public output contains $e$, $n$, and the ciphertext $c=m^e\bmod n$.

The fixed random seed gives another possible reconstruction route in the matching Sage environment. It is unnecessary here. A known, small factor interval already provides a direct method that avoids differences between random number implementations.

## Factor the public modulus

Start with a working copy of $n$. Generate the primes in the stated interval and test divisibility. Whenever a candidate divides the working value, record it and divide it out.

```python
remaining = n
factors = []

for candidate in primes_below_8296:
    if remaining % candidate == 0:
        factors.append(candidate)
        remaining //= candidate

assert remaining == 1
assert len(factors) == 777
```

The final remainder is essential evidence. Finding several small divisors is not equivalent to fully factoring the modulus. A remainder greater than one would mean the current factor list was insufficient to construct the complete private exponent.

A single division for each candidate is correct for this specific generator because the factors are distinct. A general-purpose trial division routine should divide repeatedly and track multiplicities. Applying the distinct-prime totient formula to repeated prime powers would be incorrect.

The supplied modulus occupies 8,827 bits, while every selected prime fits within thirteen bits. Trial division follows the small candidate pool, regardless of how large their product becomes. This distinction explains why examining only the advertised modulus length would miss the weakness visible in the generator.

## Recover the private operation

For the supplied square-free modulus, Euler's totient is:

$$
\varphi(n)=\prod_{i=1}^{777}(p_i-1).
$$

Compute $d=e^{-1}\bmod\varphi(n)$, then recover $m=c^d\bmod n$. Convert the resulting integer to big-endian bytes, matching the generator's `int.from_bytes(..., 'big')` operation.

```python
phi = math.prod(p - 1 for p in factors)
d = pow(e, -1, phi)
message = pow(c, d, n)
decoded = message.to_bytes((message.bit_length() + 7) // 8, "big")
assert pow(message, e, n) == c
```

The byte conversion returns the shortest big-endian representation of the recovered integer. Integer RSA does not preserve a count of leading zero bytes. That is sufficient for the supplied text flag, whose first character is nonzero, but a general binary message would need a separate length or an encoding format that preserves its boundaries.

The modular inverse also verifies that $e$ is coprime to the totient. If that condition fails on a different instance, this decryption expression cannot be used unchanged.

## Validation

The supplied `output.txt` was processed offline. Trial division recovered exactly 777 factors, their product matched the published modulus, and the final remainder was one. Decryption produced a flag-formatted message. Raising the recovered message to the public exponent reproduced the supplied ciphertext exactly.

> [!TIP]
> Re-encryption checks arithmetic and parsing together. It is more reliable than accepting output solely because some bytes resemble readable text.

These checks concern the committed challenge artifact. They do not depend on a running service, an assumed seed replay, or an unrecorded remote response.

## Remediation

Use a maintained RSA key-generation implementation with appropriately sized random prime factors. Do not choose private factors from a small public pool. Review factor sizes and key-generation constraints as well as the final modulus size. Encryption should also use a standard padding scheme; the challenge's raw integer RSA operation provides no such message encoding.

## Source files

- [RSA generator](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/DreamHack/Wargames/Crypto/many_primes/source.py)
- [Python factorization solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/DreamHack/Wargames/Crypto/many_primes/solution.py)
- [Public challenge values](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/DreamHack/Wargames/Crypto/many_primes/output.txt)
