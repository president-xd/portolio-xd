---
title: "Log Folly: recovering bytes from rotated discrete-log inputs"
description: "Using relations between consecutive rotations to reduce a discrete-log puzzle to a 256-entry lookup."
category: "Cryptography"
event: "Advent of CTF 2025"
color: "mint"
symbol: "↻"
source: "https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/advent-of-ctf/2025/crypto/log-folly/solution.py"
tags: ["Discrete logarithms", "Related messages", "Modular arithmetic"]
order: 205
---

## Challenge overview

Log Folly publishes modular exponentiations of every left rotation of the flag. Each individual output looks like a discrete-log problem: a known base raised to an unknown large integer modulo a prime.

The outputs are not independent. Rotating a byte string changes its integer value in a predictable way. Comparing consecutive outputs eliminates almost the entire unknown message and leaves one byte.

The repository includes the generator, a complete output transcript, and a solver. This makes the recovery reproducible without connecting to a challenge service.

## What the generator publishes

The source generates a 256-bit prime, uses base two, and repeats this loop:

```python
x = bytes_to_long(FLAG.encode())
h = pow(g, x, p)
print('leak: ', h)
FLAG = rotate(FLAG)
```

The rotation function moves the first character to the end. For the ASCII flag used in this transcript, each character occupies one byte. The integer encoding is big-endian.

The number of published values reveals the flag length. In the supplied output there are 32 leaks, one for each rotation.

## Deriving the byte relation

Let $x_i$ be the integer represented by one rotation, and let $b_i$ be its first byte. For a message containing $n$ bytes:

$$
x_{i+1}=256x_i-b_i(256^n-1).
$$

Multiplication by 256 shifts the integer left by one byte. Subtracting $b_i256^n$ removes the byte that moved beyond the original width, and adding $b_i$ places that byte at the end.

Since $h_i=g^{x_i}\bmod p$, the ratio of two published values satisfies:

$$
h_{i+1}(h_i^{256})^{-1}
=
g^{-b_i(256^n-1)}
\pmod p.
$$

Everything except $b_i$ is known. Define $A=g^{-(256^n-1)}\bmod p$. The ratio is now $A^{b_i}$, with only 256 possible byte values.

## Recovery procedure

The solver builds the small lookup table once:

```python
table = {pow(A, b, p): b for b in range(256)}
denom = pow(h_i, 256, p)
ratio = (h_next * pow(denom, -1, p)) % p
```

Each ratio selects a byte from that table. The last leak is compared with the first, because rotating the string by its full length returns the original message.

This avoids solving a general discrete logarithm in the full group. The work is a small table plus a linear pass over the observations.

## Checks that matter

The table must distinguish all candidate bytes. If the order of $A$ were too small, different byte values could collide. A robust implementation should check that the table has 256 entries rather than silently allowing a dictionary assignment to overwrite an earlier candidate.

After recovering the message, recompute every published exponentiation from its rotations. This checks byte order, the rotation direction, the inferred length, and the final wraparound relation in one pass.

> [!NOTE]
> The derivation assumes one byte per rotated character. The source rotates Python characters before UTF-8 encoding. A non-ASCII message would require accounting for variable-length character encodings.

## Result and fix

The included transcript is sufficient for offline recovery. No private key, random seed, or factorization of the modulus is required. The exposure comes from related secret inputs under a publicly known algebraic operation.

Do not use raw modular exponentiation as a way to conceal structured secret text. Larger parameters do not remove this relation. Use a standard encryption scheme with appropriate randomized encoding, or avoid publishing values derived from secret rotations in the first place.

This challenge is a useful example of checking relationships between outputs before choosing an expensive cryptanalytic method.

## Sources

- [Rotation and exponentiation generator](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/advent-of-ctf/2025/crypto/log-folly/source.py)
- [Published output transcript](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/advent-of-ctf/2025/crypto/log-folly/out.txt)
- [Byte lookup solver](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/advent-of-ctf/2025/crypto/log-folly/solution.py)

