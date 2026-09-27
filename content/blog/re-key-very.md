---
title: "Re Key Very: ECDSA private-key recovery from consecutive nonces"
description: "Solving the ECDSA equations when signing nonces increase by one between messages."
category: "Cryptography"
event: "Advent of CTF 2025"
color: "violet"
symbol: "k+1"
source: "https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/advent-of-ctf/2025/crypto/re-key-very/solution.py"
tags: ["ECDSA", "Nonce relationship", "secp256k1", "Key recovery"]
order: 206
---

## Challenge overview

Re Key Very signs three known messages using ECDSA on secp256k1. The initial signing nonce is random, but the generator increments it after each signature.

Changing the nonce is necessary for ECDSA security, but a known arithmetic relationship between nonces also exposes the private key. In this challenge, two signatures give two linear equations in the initial nonce and the private key. The third signature provides a consistency check.

The repository contains the exact messages, signature values, generator, and recovery script. The algebra can therefore be checked entirely offline.

## Signing equations

For message hash $z_i$, nonce $k_i$, private key $d$, and signature components $(r_i,s_i)$, ECDSA gives:

$$
s_i k_i \equiv z_i+r_i d \pmod n,
$$

where $n$ is the curve's subgroup order. This modulus is not the curve's coordinate-field prime.

The source signs three messages and then changes the nonce with:

```python
k += 1
```

Consequently, the nonces satisfy $k_i=k_0+i$ modulo the subgroup order for the equations used by the solver.

## Eliminating the private key

Take signatures $i$ and $j$, with known difference $\delta=k_j-k_i$. Rearranging each signing equation gives the same private key:

$$
\frac{s_i k_i-z_i}{r_i}
=
\frac{s_j(k_i+\delta)-z_j}{r_j}
\pmod n.
$$

Cross-multiplication produces a linear equation:

$$
(r_j s_i-r_i s_j)k_i
=
r_i s_j\delta-r_i z_j+r_j z_i
\pmod n.
$$

If the coefficient is nonzero, it is invertible modulo the prime subgroup order. One inverse recovers $k_i$. Substituting into either signature equation then recovers $d$.

The recorded implementation follows that expression directly:

```python
coeff = (rj * si - ri * sj) % n
rhs = (ri * sj * delta - ri * zj + rj * zi) % n
nonce_i = rhs * pow(coeff, -1, n) % n
```

## Verifying a candidate

A candidate should satisfy all three equations, not just the pair used to derive it. The repository checks the recovered private key against the nonce progression and every supplied signature.

There is a small indexing issue in the fallback logic: a pair beginning at signature one recovers $k_1$, rather than $k_0$. Such a candidate must be normalized by subtracting its starting index before being tested as the initial nonce.

The first pair and the pair starting at index zero do not have that offset. A careful rewrite should return both the recovered nonce and its signature index, making the conversion explicit.

## Private key versus original flag

The generator does not use the flag bytes directly as the ECDSA scalar. It applies:

```python
d = (int.from_bytes(key, 'big') % (n - 1)) + 1
```

> [!NOTE]
> Recovering $d$ proves recovery of the signing key. It does not automatically recover the original flag bytes. The inverse relation is to $d-1$ modulo $n-1$.

If the original integer was already below $n-1$, subtracting one recovers it exactly. If reduction discarded information, several original byte strings can map to the same scalar. A claim about the flag needs an additional length or format constraint.

The repository script prints the bytes of $d$ itself. Those bytes should not be accepted as the original flag without checking the generator's transformation.

Running the supplied arithmetic offline recovers a scalar whose direct byte encoding ends with `w34k~`. Subtracting one changes the final byte to the expected closing brace. Removing the fixed-width leading zero bytes gives the candidate `csd{pr3d1ct4bl3_n0nc3_==_w34k}`. This candidate is consistent with the generator's mapping and the published signature equations. The distinction prevents a successful key-recovery calculation from being reported with an incorrect final character.

## Fix

Use a maintained signing implementation with secure nonce generation. Deterministic ECDSA nonce generation must use the prescribed construction based on the key and message, not a counter added to an earlier nonce.

Testing only for duplicate nonce values is insufficient. Consecutive values are distinct but algebraically related. The required property is that signatures do not expose a usable relationship between their secret nonces.

## Sources

- [ECDSA generator and nonce increment](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/advent-of-ctf/2025/crypto/re-key-very/gen.py)
- [Signature transcript](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/advent-of-ctf/2025/crypto/re-key-very/out.txt)
- [Recovery equations and consistency checks](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/advent-of-ctf/2025/crypto/re-key-very/solution.py)
