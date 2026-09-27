---
title: "Que: rational reconstruction of a masked key ratio"
description: "Recovering a reduced secret ratio from a public exchange and examining the remaining search bound."
category: "Cryptography"
event: "BlackHat MEA 2025 Finals"
color: "violet"
symbol: "≡"
source: "https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Finals/Day-1/Crypto/que/solution.py"
tags: ["Rational reconstruction", "Key exchange", "AES", "Number theory"]
order: 204
---

## Challenge overview

Que publishes the first two packets of a custom key exchange and an AES-encrypted flag. The first packet contains a large modulus and a modular ratio of two much smaller secret integers.

Both integers share a small random multiplier called a mask. That common factor disappears from the public ratio. Rational reconstruction recovers the reduced numerator and denominator, leaving a search over their missing common factor.

The repository solution implements this approach. Its search bound deserves a separate check because the full common factor can be larger than the original mask.

## Parameters and public value

With the challenge settings, the secret components have 104 bits and the mask has 24 bits. The source constructs:

```python
mask = RandomInteger(2 ** self.sizes['m'])
k = mask * RandomInteger(2 ** self.sizes['k'])
r = mask * RandomInteger(2 ** self.sizes['r'])
C1 = (k * inverse(r, p)) % p
```

The resulting $k$ and $r$ fit within 128 bits. The modulus has 387 bits according to the configured size calculation: $258+104+24+1$.

Write $k=m u$ and $r=m v$. For an invertible nonzero mask, the published value satisfies:

$$
C_1 \equiv u v^{-1} \pmod p.
$$

The modular representation therefore does not conceal the ratio behind a large random factor.

## Rational reconstruction

Rational reconstruction finds small integers $n,d$ such that $C_1d \equiv n \pmod p$. The solver uses the extended Euclidean algorithm, stopping when the remainder fits below $\sqrt{(p-1)/2}$.

The actual reduced values are far smaller than that bound. They are at most the original 104-bit components, while the bound is roughly 193 bits. This size gap makes the intended fraction recoverable under the reconstruction conditions.

The implementation verifies both the size bounds and the congruence before returning. It also normalizes the denominator's sign. Those checks prevent a convenient-looking Euclidean intermediate from being accepted without justification.

## Searching for the encryption key

The flag encryption derives its AES key from the fixed-width secret:

```python
secret = k_candidate.to_bytes(16, "big")
aes_key = sha256(secret).digest()
```

The 16-byte encoding is significant. Omitting leading zero bytes changes the SHA-256 input and produces a different AES key.

The solution multiplies the reconstructed numerator by candidate common factors, decrypts the first ciphertext block, and tests for the known flag prefix. A matching candidate is then used to decrypt the complete ciphertext.

For a complete implementation, the recovered plaintext should also pass PKCS#7 padding validation and the expected flag format. The repository prints raw decrypted bytes and does not explicitly unpad them.

## An important search limitation

Let $g=\gcd(u,v)$. Rational reconstruction returns $u/g$ and $v/g$, so the factor needed to recover $k$ is $m g$.

> [!WARNING]
> The supplied search stops below $2^{24}$. That covers the mask when the inner integers are coprime, but it does not cover every possible value of the full common factor $m g$.

This is a limitation of the recorded solver, not a reason to discard the ratio leak. A failed search can mean the bound was too narrow rather than that reconstruction was incorrect. No captured transcript is included in this challenge directory, so no particular successful candidate is claimed here.

## Fix

Avoid custom key exchanges built from modular arithmetic whose operands have exploitable size relationships. Use an established authenticated key exchange with validated parameters and a standard key derivation function.

Hashing the recovered integer does not restore the lost uncertainty. Once the candidate set is small enough to enumerate, a known plaintext prefix can identify the correct derived key. The security analysis must cover the distribution of the original secret, its public algebraic relationships, and its exact encoding.

## Sources

- [Protocol parameters and flag encryption](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Finals/Day-1/Crypto/que/source.py)
- [Rational reconstruction and candidate search](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Finals/Day-1/Crypto/que/solution.py)
