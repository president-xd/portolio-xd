---
title: "Cand1esaNdCrypt0: a zero-value RSA signature forgery"
description: "Constructing a printable transaction whose custom polynomial digest is zero for every secret coefficient."
category: "Cryptography"
event: "Pragyan CTF 2026"
color: "violet"
symbol: "≡"
source: "https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/PragyanCTF/2026/Crypto/%21%21Cand1esaNdCrypt0%21%21/solution.py"
tags: ["RSA", "Signature forgery", "Polynomial hash", "Modular arithmetic"]
order: 209
---

## Challenge overview

Cand1esaNdCrypt0 signs an approval message and verifies a separate transaction message. Each message has a fixed prefix followed by a user-supplied suffix. The server processes the resulting bytes with a custom polynomial and signs the result using raw RSA exponentiation.

The polynomial has no constant term. Any encoded message divisible by its public modulus makes the polynomial equal zero, regardless of its two secret coefficients. The integer zero is also its own RSA signature. The repository solution therefore constructs a valid printable transaction with that residue and submits signature `0`.

The attack does not factor the RSA modulus, recover a private exponent, or require the approval signature offered by the service. It targets the way the application turns messages into values for signing.

## Message encoding and restrictions

The transaction prefix is the following 29-byte string, including its final newline:

```python
B = b"I authorize the transaction:\n"
```

The server requires a suffix of exactly 48 bytes, all between ASCII 32 and 126. After joining prefix and suffix, it appends one byte containing the message length modulo 256. The transaction has 77 bytes before this final byte, so the appended value is `0x4d`.

The complete 78-byte sequence becomes a big-endian integer. Both the newline in the prefix and the length byte are part of that integer. Treating the displayed prefix as ordinary text without its newline would produce a different target and invalidate the construction.

## The zero digest

The server's public prime is $P=2^{128}-159$. For random secret coefficients $a$ and $b$, its digest function is:

$$
g(x,a,b)=x^3+ax^2+bx\pmod P.
$$

Every term contains $x$. Consequently, $x\equiv0\pmod P$ implies $g(x,a,b)=0$ for all possible values of the coefficients.

RSA verification checks whether the supplied signature raised to the public exponent equals that digest. With a positive exponent, `pow(0, e, n)` is zero. A matching message therefore passes the check with the hexadecimal signature string `0`.

> [!NOTE]
> The service also reveals a relation between the two coefficients after signing an approval. The recorded solution does not use that leak. Finding a shared zero of the polynomial removes the need to recover either coefficient.

## Solving for a printable suffix

Let $S$ be the 48-byte suffix interpreted as an integer and let $B_{int}$ represent the prefix. The complete encoded value satisfies:

$$
x=B_{int}256^{49}+256S+77.
$$

The suffix residue needed to make $x$ zero modulo $P$ is:

$$
S\equiv-(B_{int}256^{49}+77)256^{-1}\pmod P.
$$

The inverse exists because the prime is odd. This congruence fixes a residue class, rather than a unique 48-byte string, leaving room to meet the printable-character restriction.

The solution splits the suffix into a 32-byte head and a 16-byte tail. Since $2^{128}\equiv159\pmod P$, it can choose a printable head and calculate the required tail directly:

```python
tail = (target - head_integer * 159) % P
tail_bytes = tail.to_bytes(16, "big")
```

It accepts the candidate only when every tail byte is printable. Otherwise, it samples another head. This approach replaces a search over all 48 suffix bytes with repeated construction and filtering of a determined 16-byte tail.

## Validation and limits

Before submission, verify the exact suffix length and every byte's printable range. Rebuild the message with the original prefix and length byte, then check that its integer residue modulo $P$ is zero. This final residue test catches encoding errors independently of the search implementation.

The repository includes that residue assertion before making a connection. It does not include a captured successful server transcript or a saved printable suffix. The search also has no fixed iteration bound. Its runtime depends on finding a printable tail; a claimed number of seconds would need a measured run.

The algebraic forgery can be checked locally without that remote service. For a correctly encoded zero-residue message, evaluate the polynomial with several coefficient pairs and verify that the zero signature satisfies the public RSA equation.

## Fix

Use a standard signature construction such as RSA-PSS with a maintained cryptographic library. Hash the complete, unambiguous message and include the action type in the signed content so approvals and transactions have distinct meanings.

Adding a special rejection for zero would close this exact input while leaving the custom construction without an adequate security basis. Replacing the polynomial and textbook RSA step addresses the underlying design problem. Input restrictions alone cannot make a weak message-to-signature mapping secure.

## Sources

- [Encoding, polynomial digest, and RSA verification](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/PragyanCTF/2026/Crypto/%21%21Cand1esaNdCrypt0%21%21/server.py)
- [Printable suffix search and zero signature](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/PragyanCTF/2026/Crypto/%21%21Cand1esaNdCrypt0%21%21/solution.py)
