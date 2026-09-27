---
title: "Hatagawa I: recovering an LCG from repeated flag encryption"
description: "Recovering a 64-bit generator from known plaintext and consecutive ciphertext samples."
category: "Cryptography"
event: "BlackHat MEA 2025 Qualifiers"
color: "violet"
symbol: "∑"
source: "https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Qualification/Crypto/Hatagawa_I/solution.py"
tags: ["LCG", "Known plaintext", "Modular arithmetic"]
order: 201
---

## Challenge overview

Hatagawa I encrypts a fixed flag by XORing it with bytes from a linear congruential generator, or LCG. Each request advances the same generator. The encryption output changes, but consecutive responses remain connected by a short algebraic recurrence.

The repository solution uses the known eight-byte prefix `BHFlagY{` to recover one complete generator state from each ciphertext. It then solves for generator parameters and reconstructs the remaining bytes of the first message.

## Generator and byte order

The generator updates its state and returns eight bytes:

```python
self.x = (self.a * self.x + self.c) & self.m
return self.x.to_bytes(-(-self.m.bit_length() // 8), 'big')
```

Although the variable `MOD` is set to $2^{64}-1$, the code uses it as a bitmask. The arithmetic is therefore modulo $2^{64}$, not modulo $2^{64}-1$.

The multiplier satisfies $a \equiv 5 \pmod 8$, and the increment $c$ is odd. Each output is the complete state in big-endian order. These details define the equations that the solver must use.

## Recovering observed states

For ciphertext $C_i$ and known prefix $P$, XOR reveals the first eight keystream bytes:

$$
z_i = \operatorname{int}_{BE}(C_i[0:8] \oplus P).
$$

A flag of $L$ bytes consumes $n=\lceil L/8 \rceil$ generator outputs. The final output is still consumed when only part of it is used. As a result, the observed states are separated by $n$ steps, rather than being consecutive LCG outputs.

All samples must come from one session. A new process creates new parameters and a new seed, so ciphertexts collected across independent instances do not share one recurrence.

## Recovering the step multiplier

Advancing the generator by $n$ steps gives:

$$
z_{i+1}=A z_i+B \pmod {2^{64}},
\qquad
A=a^n,\quad B=c\sum_{j=0}^{n-1}a^j.
$$

Subtracting adjacent equations removes $B$. The solver can then obtain candidates for $A$ from three observed states.

There is a practical complication: differences may be even and therefore noninvertible modulo $2^{64}$. The solution removes their common powers of two, performs an inverse in the smaller power-of-two modulus, and enumerates the missing high-bit possibilities. Intersecting candidates from several triples reduces ambiguity.

## Recovering the original recurrence

Finding $A$ does not directly identify $a$. There can be multiple solutions to $a^n=A$ in this ring. The repository solves this by lifting candidates one bit at a time, beginning with the known constraint $a \equiv 5 \pmod 8$.

For each candidate multiplier, it computes the geometric sum and solves for odd values of $c$. It checks the resulting parameters against every observed transition before decrypting.

> [!WARNING]
> A plaintext prefix and closing brace are useful filters, but they are not mathematical proof that a candidate is unique. Check that a candidate decrypts every sample to the same complete plaintext. Additional known plaintext can help distinguish remaining possibilities; extra starting states alone may preserve the same ambiguity.

## Result and limits

The solution reconstructs the keystream starting at the recovered state $z_0$, then XORs it with the first ciphertext. It does not need the original seed because the first useful state is already known.

The repository includes the recovery procedure but no captured competition transcript. The source also supplies a default debugging flag. That default must be distinguished from an actual remote result.

## Fix

An LCG can be suitable for some simulations, but it is not a cryptographic keystream generator. Its state transitions are too predictable once output becomes visible.

Use a standard authenticated encryption construction with securely generated keys and correctly managed nonces. A keystream must remain unpredictable even when an attacker knows part of a plaintext. Removing a familiar flag prefix would only hide one convenient observation; it would not repair the generator.

## Sources

- [Challenge generator and encryption loop](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Qualification/Crypto/Hatagawa_I/challenge.py)
- [State recovery and parameter lifting](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/BlackHatMEA/2025/Qualification/Crypto/Hatagawa_I/solution.py)
