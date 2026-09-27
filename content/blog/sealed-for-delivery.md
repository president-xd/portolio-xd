---
title: "Sealed for Delivery: forging a token from an algebraic MAC"
description: "Recovering selected secret bits through paired usernames and converting a user token into an admin token."
category: "Cryptography"
event: "Advent of CTF 2025"
color: "mint"
symbol: "±"
source: "https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/advent-of-ctf/2025/crypto/sealed-for-delivery/solution.py"
tags: ["MAC forgery", "Chosen messages", "Token authentication", "Bit arithmetic"]
order: 207
---

## Challenge overview

Sealed for Delivery issues tokens containing an encoded username and an expiry time. It authenticates each token with a custom operation based on modular exponentiation and a secret XOR mask.

The service lets users register accounts and obtain valid tokens. Carefully related usernames produce token messages differing in one controlled bit. Comparing their tags reveals the direction of the corresponding exponent change, which exposes selected bits of the secret.

The repository solution uses those recovered bits to change a valid user token into an admin token while preserving its expiry.

## Token layout

The token message consists of 24 username bytes followed by eight expiry bytes. The username is encoded from a 64-character alphabet, with six bits per character.

The compression routine enumerates a left-padded username and shifts each character index by `6 * i`. It then serializes the resulting integer in big-endian order. These two conventions must be handled separately: character position determines a bit offset in the compressed integer, while byte serialization determines where that integer sits in the full token.

A bit at position $k$ in the username integer occupies position $k+64$ in the complete 256-bit message.

## The custom tag

Ignoring the final representation step, the tag is:

$$
t=g^{m\oplus s}\pmod p.
$$

The service replaces values above $p/2$ by $p-t$. This means the observed tag is either the original group element or its negative.

The solution removes that sign ambiguity by squaring. For paired messages with tags $t_0,t_1$, it computes:

$$
R=t_1^2(t_0^2)^{-1}\pmod p.
$$

If the messages differ only at bit $k+64$, their XOR-masked exponents differ by either $+2^{k+64}$ or $-2^{k+64}$. Therefore $R$ matches one of two known group elements:

$$
g^{2^{k+65}}
\quad\text{or}\quad
g^{-2^{k+65}}.
$$

The matching direction reveals the secret bit when combined with the known base-message bit.

## Collecting valid pairs

The repository builds a base username and 192 usernames, each toggling one bit of its compressed value. It registers those accounts, then requests paired tokens.

```python
exp0 = bytes.fromhex(info0)[24:]
exp1 = bytes.fromhex(info1)[24:]
if exp0 == exp1:
    # The pair differs only in its username prefix.
    break
```

Both logins must have the same expiry bytes. Otherwise the messages differ in the timestamp as well, and the one-bit relation no longer applies.

The checks on username length and first character also matter. A mathematically suitable bit flip is useful only when the resulting username is accepted by registration.

## Forging the admin token

After recovering the 192 secret bits that overlap the username field, the solution requests a fresh base token. It computes the signed exponent change required to replace that username with the compressed `admin` value.

Multiplying the base tag by the corresponding powers of $g$ applies that change. The expiry remains unchanged, so the lower 64 secret bits cancel and do not need to be recovered.

> [!NOTE]
> The recovered value represents secret bits 64 through 255 of the full message mask. Calling these the low 192 bits of the complete secret would be an endian and indexing error.

## Result and fix

The source and solution specify a full token-forgery procedure, but there is no captured service transcript in the directory. The default flag in `chal.py` is explicitly an example. It should not be reported as a competition result.

Replace the algebraic construction with a standard MAC such as HMAC over an unambiguous token encoding. Include the username, expiry, and relevant context in the authenticated data. Use constant-time tag verification and validate expiry after authenticity succeeds.

The central failure is the predictable relationship between tags for chosen messages. Hiding a sign or using a large prime does not remove that relationship.

## Sources

- [Token format, custom MAC, and verification](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/advent-of-ctf/2025/crypto/sealed-for-delivery/chal.py)
- [Paired-bit recovery and admin-token construction](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/advent-of-ctf/2025/crypto/sealed-for-delivery/solution.py)

