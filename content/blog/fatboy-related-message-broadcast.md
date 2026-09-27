---
title: "FatBoy: related-message RSA across eleven recipients"
description: "Combining public quadratic padding equations with CRT to form one degree-ten polynomial for small-root recovery."
category: "Cryptography"
event: "FlagYard Training Labs"
color: "mint"
symbol: "CRT"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/FlagYard/Training_Labs/Crypto/FatBoy"
tags: ["RSA", "Broadcast attack", "Coppersmith"]
order: 308
---

## Overview

FatBoy encrypts the same message for several RSA recipients after applying a public quadratic expression. Each recipient has a different modulus, but the expression is determined by the entry's position in the supplied log. All eleven public keys use exponent five.

This creates eleven polynomial equations in one unknown message. The solution combines them using the Chinese remainder theorem and searches for a small root of the resulting polynomial. The large padding coefficients do not make the messages independent because their relationship remains public.

## Preserve the log order

The repository contains `player.py`, `server_logs.json`, and a Sage solution. The small player file records the padding and exponentiation expression; it is not a complete standalone service. The log provides the public keys and ciphertexts needed for offline analysis.

Each log stores its public key in Base64 and its ciphertext as a hexadecimal string. Decode the key with an RSA parser and convert the ciphertext with base sixteen. Preserve integer precision throughout this process; decimal approximations of the large moduli or coefficients cannot be used in the modular equations.

The index is the position in the original JSON list. Sorting by modulus, key text, or ciphertext would associate the wrong padding polynomial with a record and invalidate the equations.

For entry $i$, the padding function is:

$$
f_i(m)=a_i m^2+b_i m+c_i,
$$

where $a_i=(3+i)2^{1024}$, $b_i=5\cdot2^{1024}+i4^{1024}$, and $c_i=8\cdot2^{1024}+i6^{1024}$.

Be careful with the powers: $4^{1024}$ and $6^{1024}$ are exponentiations, not small multipliers applied to $2^{1024}$.

## Build the public equations

Each logged ciphertext $C_i$ satisfies:

$$
g_i(m)=f_i(m)^5-C_i=0\pmod{n_i}.
$$

The polynomial degree is ten because the padding is quadratic and the RSA exponent is five. The unknown is still the original message integer. There is no need to introduce a different message variable for every recipient.

The repository builds those polynomials over the integers, then combines them modulo the product of all eleven moduli.

## Combine with CRT

Let $N=\prod_i n_i$ and $M_i=N/n_i$. If the moduli are pairwise coprime, compute $y_i=M_i^{-1}\bmod n_i$. The combined polynomial is:

$$
G(X)=\sum_i g_i(X)M_i y_i\pmod N.
$$

At the correct message, each recipient equation vanishes in its own modulus, so $G(m)=0\pmod N$. The implementation reduces all coefficients modulo $N$ before passing the polynomial to Sage's modular polynomial ring.

```python
N = product(entry["n"] for entry in entries)
G = R(0)
for entry in entries:
    ni = entry["n"]
    Mi = N // ni
    G += make_poly(entry) * Mi * Mi.inverse_mod(ni)
```

Pairwise GCD checks should precede the inverses. A shared factor would be a separate RSA weakness, and the CRT expression above would need different handling.

## Normalize and search

The solution converts $G$ to a monic polynomial by multiplying by the inverse of its leading coefficient modulo $N$. That inverse is another condition to check explicitly.

```python
Gm = G.change_ring(Zmod(N))
Gm *= Integer(Gm.leading_coefficient()).inverse_mod(N)
roots = Gm.small_roots(beta=1.0, epsilon=0.04)
```

The script lets Sage choose its root bound. Supplying the loose expression $N^{1/10}$ directly would ignore the margin used by the selected lattice parameters. Returned roots should be checked against every original ciphertext equation before their decoded bytes are accepted.

## Validation and limits

Offline inspection confirmed eleven 1024-bit public moduli, exponent five for every key, pairwise coprimality, and an invertible combined leading coefficient. The complete Sage root search was not rerun, so this article does not claim a newly recovered flag.

> [!NOTE]
> Eleven recipients alone do not prove recovery. The public message relation, polynomial degree, message bound, and lattice parameters all affect whether the small-root search succeeds.

## Remediation

Use standard randomized RSA encryption encoding rather than deterministic public polynomial padding. Re-encrypting the same content for different recipients should not expose related low-degree equations in a common message. Keep the padding and key-generation choices within a maintained cryptographic library, and validate imported public keys before processing stored records.

## Source files

- [Padding expression](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/FlagYard/Training_Labs/Crypto/FatBoy/player.py)
- [Public keys and ciphertext log](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/FlagYard/Training_Labs/Crypto/FatBoy/server_logs.json)
- [CRT and small-root solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/FlagYard/Training_Labs/Crypto/FatBoy/solution.sage)
