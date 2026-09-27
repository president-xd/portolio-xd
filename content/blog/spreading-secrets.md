---
title: "Spreading Secrets: deterministic sharing coefficients"
description: "Reducing a threshold-sharing scheme to one polynomial equation because every coefficient is derived from the secret."
category: "Cryptography"
event: "LA CTF 2026"
color: "violet"
symbol: "Σ"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/laCTF/2026/Crypto/spreading-secrets"
tags: ["Secret sharing", "Finite fields", "Polynomial roots"]
order: 109
---

## Overview

Spreading Secrets builds a degree-nine sharing polynomial with a threshold of ten. Only the first share is published. In ordinary Shamir secret sharing, the other nine coefficients would be independent random field elements. Here, they are successive outputs of a public cubic recurrence seeded with the secret itself.

That makes every coefficient a known polynomial function of one unknown value. A single published share becomes an algebraic equation in the secret, and the repository solution finds its roots over the challenge's finite field.

## How shares are generated

The challenge converts the flag bytes to an integer and generates a 512-bit prime $p$. Its coefficient generator begins with the secret as its internal state. Each next state applies a cubic function:

$$
g(s) = as^3 + bs^2 + cs + d \pmod p
$$

The constants $a$, $b$, $c$, and $d$ are fixed in the source. The sharing function constructs its coefficients this way:

```python
rng = RNG(secret, p)
coefficients = [secret]
for i in range(threshold - 1):
    coefficients.append(rng.next())
```

Thus the coefficients are $s$, $g(s)$, $g(g(s))$, and so on. They are related deterministically instead of providing nine independent random values that conceal the constant coefficient.

## What the first share reveals

The published share has coordinate $x = 1$. Evaluating a polynomial at one adds all its coefficients, because every power of one remains one. The known ordinate $y_1$ therefore satisfies:

$$
y_1 = s + g(s) + g^{\circ 2}(s) + \cdots + g^{\circ 9}(s) \pmod p
$$

Here $g^{\circ k}$ means applying the function $k$ times. It is function composition, not ordinary exponentiation of its output.

Moving the known value to the left produces a univariate polynomial $F(s) = 0$. Each composition multiplies the degree by three, so the last term has degree $3^9 = 19683$. That degree is large enough to require appropriate polynomial tools, but far smaller than brute-forcing an arbitrary 512-bit field element.

## Constructing the polynomial

The repository solution uses `python-flint` with a modular polynomial context. It starts with the formal variable `x` and repeatedly substitutes the current state into the cubic recurrence:

```python
state = x
total = x
for _ in range(9):
    s2 = state * state
    s3 = s2 * state
    state = cA * s3 + cB * s2 + cC * state + cD
    total += state

f = total - ctx([y1])
roots = f.roots()
```

All operations remain modulo $p$. Treating these as ordinary integer polynomials would produce unnecessarily large coefficients and would solve a different problem. The code also includes a SageMath version using a polynomial ring over `GF(p)`.

## Interpreting roots

Each root is a candidate secret residue. The solution converts candidate integers to big-endian bytes and checks for the challenge's `lactf` marker. A readable prefix is a useful filter, but a candidate should also be substituted back into the recurrence and checked against the published share.

> [!NOTE]
> A polynomial can have multiple roots. The source does not justify assuming the first root is the secret, and the solution explicitly loops over candidates.

There is another boundary to preserve: field arithmetic identifies the secret modulo $p$. Recovering the original integer directly assumes its encoded value fits the field or that the challenge format resolves any ambiguity. The published code does not enforce `SECRET < p`, so that assumption should not be silently generalized to arbitrary inputs.

## Result and evidence

The challenge source includes the prime and first share as comments, and the solution copies those parameters into its root-finding procedure. These support an offline algebraic solution. Runtime estimates printed by the script are guidance from the original file, not measurements performed for this article. No unique flag value or completed root-finding run is claimed here.

## Remediation

> [!FIX]
> Generate each nonconstant coefficient independently with a cryptographically secure random source over the field. Do not seed a predictable recurrence with the value being shared.

The threshold guarantee depends on the distribution of the coefficients, not just the degree of the polynomial or the number of shares. Also ensure that the secret representation fits the field and that reconstruction verifies share parameters consistently. A ten-share label cannot provide ten-share secrecy when the other coefficients are fixed functions of the secret.

## Sources

- [Sharing function and published parameters](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/laCTF/2026/Crypto/spreading-secrets/chall.py)
- [FLINT and SageMath solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/laCTF/2026/Crypto/spreading-secrets/solution.py)
