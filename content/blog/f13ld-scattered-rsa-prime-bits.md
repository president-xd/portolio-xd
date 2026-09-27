---
title: "F13lD: modeling scattered RSA prime-bit leaks"
description: "Reconstructing the layout of a partial prime disclosure and combining a bounded high-bit search with a small-root calculation."
category: "Cryptography"
event: "Tuwaiq Nights CTF 2026"
color: "blue"
symbol: "RSA"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/Tuwaiq-Nights-CTF/2026/Crypto/F13lD"
tags: ["RSA", "Coppersmith", "Partial key exposure"]
order: 307
---

## Overview

F13lD publishes an RSA ciphertext and a partially redacted binary representation of one prime factor. The missing bits occur in three separate ranges. Understanding their positions is the main preparation step: the list is little-endian, and its zero entries include deliberate redactions as well as genuine known zero bits.

The repository solution searches the unknown high bits and represents the remaining uncertainty as one bounded polynomial root. This article explains that model and the checks needed to distinguish a valid factor from an unsuccessful lattice result.

## Map the leak precisely

The generator chooses two 512-bit primes and uses public exponent 65537. It obtains `p.digits(2)`, which lists the least significant bit first. The published list has 493 entries.

Its structure is:

| Bit positions | Meaning |
| --- | --- |
| 0 through 18 | Redacted low bits |
| 19 through 119 | Published bits |
| 120 through 138 | Redacted middle bits |
| 139 through 492 | Published bits |
| 493 through 510 | Unpublished high bits |
| 511 | Known to be one for a 512-bit prime |

This leaves redacted regions of 19 low bits and 19 middle bits, plus 18 unpublished high bits. Primality fixes bit zero to one, so that low bit is not an independent unknown. The repository keeps the broader low-region bound instead of using this extra constraint. The solution checks the list length and both explicit redaction ranges before doing any cryptographic work.

## Reconstruct the fixed portion

Convert the published little-endian bits to an integer and add the known top bit:

```python
p_known = sum(bit * 2**i for i, bit in enumerate(leaky))
p_known += 2**511
```

For a candidate high-bit value $h$, define $p_0=p_{known}+h2^{493}$. The actual prime is then $p=p_0+x$, where:

$$
x=x_{low}+2^{120}x_{mid},
\qquad 0\le x_{low},x_{mid}<2^{19}.
$$

The repository uses the conservative bound $x<2^{140}$. It does not enumerate all combinations of the 38 missing low and middle bits. Their combined numeric range becomes the bound for a small-root calculation.

## Search the high region

There are $2^{18}$ possible high-bit values. For each one, build the monic polynomial $f(X)=X+p_0$ over integers modulo $N$. The correct unknown $x$ makes this polynomial zero modulo the unknown factor $p$ of $N$.

The Sage solution applies:

```python
for high in range(2**18):
    p_partial = p_known + high * 2**493
    f = (x + p_partial).monic()
    roots = f.small_roots(X=2**140, beta=0.49, epsilon=0.09)
```

Here `beta` describes the lower bound on the size of the unknown divisor relative to $N$. The code uses 0.49 rather than assuming that this particular prime is at least $\sqrt N$. Two similarly sized primes can still lie on opposite sides of that value.

The selected parameters and a large outer search make this a computational method, not a promise of an immediate result. An empty root list for one candidate means the search must continue.

## Validate before decrypting

For every returned root, reconstruct `p_candidate = p_partial + root` and require exact divisibility of $N$. Then recover $q=N/p$ and the RSA private exponent. Re-encrypting the decrypted integer provides an additional consistency check against the published ciphertext.

The public listing uses Sage syntax despite the `.py` filename. Treat it as a mathematical challenge listing, not a directly runnable standard Python module. The accompanying `.sage` solution is the clearer execution reference.

## Validation scope

The supplied leak was checked offline: it has 493 little-endian entries, both designated 19-bit ranges are zeroed, and the remaining high region has 18 unknown bits once bit 511 is fixed. The complete Sage search was not run for this article, so no fresh flag recovery or execution time is claimed.

> [!FIX]
> Partial prime data is private key material. Redacting selected ranges is not a safe way to publish debug output from RSA key generation.

Remove such diagnostic output, use a maintained key-generation library, and replace any key whose factor bits were disclosed. Enlarging the ciphertext or changing the message format cannot repair an exposed factor.

## Source files

- [Challenge listing and leaked bits](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/Tuwaiq-Nights-CTF/2026/Crypto/F13lD/chal.py)
- [Bounded search and small-root solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/Tuwaiq-Nights-CTF/2026/Crypto/F13lD/solve.sage)
