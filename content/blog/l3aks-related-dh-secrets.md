---
title: "L3aks: recovering a Diffie-Hellman secret from related bit leaks"
description: "Turning two partial shared-secret disclosures into a small lattice and validating the resulting AES decryption offline."
category: "Cryptography"
event: "Tuwaiq Nights CTF 2026"
color: "violet"
symbol: "LLL"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/Tuwaiq-Nights-CTF/2026/Crypto/L3aks"
tags: ["Diffie-Hellman", "Lattices", "Partial disclosure"]
order: 306
---

## Overview

L3aks publishes a Diffie-Hellman exchange together with the upper 257 bits of two related shared secrets. Each secret still has 255 unknown low bits. The relation between them is public, allowing the unknown parts to be expressed as a short vector in a three-dimensional lattice.

The repository includes the generator, the exact output values, and a Sage solution. The supplied artifact can be analyzed entirely offline. The final objective is to recover the first shared secret and derive the AES key exactly as the generator does.

## Establish the public relation

The first shared secret is $s=g^{ab}\bmod p$. The server also publishes a scalar $c$ and creates a second value from the exponent $a+c$:

$$
s_2=g^{(a+c)b}=s\cdot B^c\pmod p,
\qquad B=g^b\bmod p.
$$

Since $B$, $c$, and $p$ are available, compute $t=B^c\bmod p$. The relationship simplifies to $s_2\equiv ts\pmod p$. Recovering either private exponent is unnecessary.

The mask preserves bit positions 255 through 511. Its disclosed results $r_1$ and $r_2$ therefore satisfy:

$$
s=r_1+x,\qquad s_2=r_2+y,
\qquad 0\le x,y<2^{255}.
$$

The leak is more than a rough estimate. It supplies an exact interval for each secret. The printed `AC` value also provides a consistency check on the transcript: it must equal `A * pow(g, c, p) % p`. Confirm this relationship before the lattice step so that accidentally mixed records do not produce a misleading search failure. Both reconstructed shared secrets must remain below the published field modulus.

Keep the leaked integers at their original bit positions. The source publishes masked values, not compact 257-bit prefixes shifted down to zero. Shifting them before using these equations would change the intervals. If a parser stores only the prefixes, restore the missing 255 zero positions before reconstructing either secret.

## Form the small-vector problem

Substitute the interval expressions into the public relation:

$$
tx-y\equiv r_2-tr_1\pmod p.
$$

Let $c_0=(r_2-tr_1)\bmod p$ and $K=2^{255}$. The repository builds this integer basis:

```python
M = Matrix(ZZ, [
    [p,  0, 0],
    [t,  1, 0],
    [c0, 0, K],
])
reduced = M.LLL()
```

An integer combination of these rows can produce $(y,x,-K)$. Both unknown coordinates have magnitude below $K$, so the desired vector is short compared with the original large modular terms.

LLL changes the basis while preserving the lattice. It does not directly label a vector as the correct secret. The solution must examine reduced rows and validate their interpretation.

## Extract and verify a candidate

Only vectors whose final coordinate is $K$ or $-K$ have the embedding shape used here. Account for the sign, interpret the first two coordinates as $y$ and $x$, and check both bounds. Then verify the original modular equation:

```python
candidate = r1 + x
assert 0 <= x < 2**255
assert 0 <= y < 2**255
assert candidate * t % p == r2 + y
```

The repository first checks individual reduced rows. If those do not yield a valid candidate, it checks small combinations with coefficients from negative two through two. That fallback is specific to this compact lattice; LLL output alone is not a universal guarantee of recovery for arbitrary leak sizes.

## Derive the key and decrypt

The generator hashes the ASCII decimal representation of the shared secret with SHA-1 and takes its first sixteen bytes. Byte encoding matters: hashing a hexadecimal string or the integer's binary representation gives a different key.

```python
key = hashlib.sha1(str(secret).encode("ascii")).digest()[:16]
cipher = AES.new(key, AES.MODE_CBC, bytes.fromhex(iv_hex))
plaintext = unpad(cipher.decrypt(bytes.fromhex(ct_hex)), 16)
```

The supplied ciphertext is 48 bytes and its IV is 16 bytes. PKCS#7 unpadding is applied only after decryption.

## Validation and remediation

An offline calculation used an exact rational implementation of the same lattice reduction approach. A candidate satisfied both leak bounds and the original shared-secret relation. The supplied AES ciphertext then decrypted with valid padding to a flag-formatted result.

> [!FIX]
> Do not log or disclose partial shared secrets. Keep key-agreement values within the cryptographic implementation and use a standard key derivation and authenticated encryption construction.

Changing the final hash would not protect a shared secret that can already be reconstructed. The decisive issue is the pair of related partial disclosures.

## Source files

- [Generator and bit mask](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/Tuwaiq-Nights-CTF/2026/Crypto/L3aks/server.py)
- [Lattice solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/Tuwaiq-Nights-CTF/2026/Crypto/L3aks/solve.sage)
- [Supplied exchange and ciphertext](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/Tuwaiq-Nights-CTF/2026/Crypto/L3aks/output.txt)
