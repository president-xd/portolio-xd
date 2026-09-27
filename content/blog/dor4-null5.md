---
title: "Dor4 Null5: an eight-bit check in an authentication protocol"
description: "Why XORing eight response checks together reduces authentication to a one-byte condition."
category: "Cryptography"
event: "Pragyan CTF 2026"
color: "mint"
symbol: "⊕"
source: "https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/PragyanCTF/2026/Crypto/Dor4_Null5/solution.py"
tags: ["Authentication", "XOR", "Verification", "HKDF"]
order: 208
---

## Challenge overview

Dor4 Null5 implements a challenge-response login protocol. It uses HKDF, AES, and HMAC to compute values from an account secret. These primitives do not fail in the demonstrated attack. The final comparison combines eight byte checks into one byte, leaving only 256 possible outcomes.

The repository solution repeatedly attempts to log in as `Administrator` using an eight-byte zero challenge and an eight-byte zero response. It does not derive the administrator's password, recover an AES key, or calculate a valid HMAC. It relies on the reduced verification condition eventually accepting the fixed response.

The source and solution are sufficient to explain the weakness. They do not include a captured competition response, so the example flag in the environment fallback is not treated as a recovered result.

## Login inputs and key derivation

The login handler requires a client challenge of exactly eight bytes and a username between seven and nineteen characters. The account must already exist. `Administrator` meets those conditions and is present in the initial account dictionary.

After finding the account, the server creates a fresh eight-byte random challenge. It derives a 16-byte session key using HKDF with SHA-256. The password string supplies the master input, while the client challenge followed by the server challenge supplies the salt.

The server then runs `compute_path` to produce an expected eight-byte value. That function repeatedly encrypts a sliding 16-byte window using AES-ECB and mixes the first output byte into its state. The final verifier also computes an HMAC over the expected value and takes its first eight bytes as a mask.

Those details explain why a new server challenge changes the internal comparison values. They do not change the size of the final acceptance condition.

## Where verification loses information

The decisive code is short:

```python
checksum = 0
for i in range(8):
    checksum ^= expected[i] ^ provided[i] ^ mask[i]
return checksum == 0
```

XOR is associative and commutative. Reordering the expression gives:

$$
\bigoplus_{i=0}^{7} provided_i
=
\left(\bigoplus_{i=0}^{7} expected_i\right)
\oplus
\left(\bigoplus_{i=0}^{7} mask_i\right).
$$

The right side is one unknown byte. The provided response only needs the same combined XOR, rather than eight independently matching byte values. Changing two provided bytes by the same XOR difference leaves its checksum unchanged.

For any fixed expected value and mask, exactly $2^{56}$ of the $2^{64}$ possible responses satisfy this equation. Choose any first seven response bytes and the equation determines the eighth. This is an exact property of the verifier, independent of AES strength.

## Repeated attempts

An all-zero response has combined XOR zero. Under the usual assumption that fresh session values make the target byte approximately uniform, a fixed zero response succeeds with probability about $1/256$ per attempt.

The service allows `0x1337`, or 4,919, menu operations in one process. The supplied loop performs up to 2,999 attempts. If trials are independent, their cumulative success probability is approximately:

$$
1-(255/256)^{2999}\approx 0.999992.
$$

This is a probabilistic estimate, not a guarantee. Network failures, process resets, and an unusual output distribution can affect an actual run. A uniformly random eight-byte response would have the exact one-in-256 acceptance fraction for each fixed internal state.

> [!WARNING]
> The recorded network helper contains a conditional-expression precedence bug. When its marker is a string, the condition tests the encoded marker itself and can return after the first received chunk. Split responses can therefore break prompt synchronization even though the cryptographic argument remains valid.

## Correct verification

The intended response should be derived as a complete byte string, then compared with a constant-time comparison function. A verifier must require every byte to match. XOR accumulation is inappropriate because errors at different positions can cancel.

If a low-level comparison accumulates differences, an OR operation preserves any nonzero difference; a maintained constant-time library function is still preferable. Length checks must happen before comparison so missing or extra bytes cannot be ignored.

For a real authentication system, use an established protocol and rate limits. Rate limits reduce repeated guessing, but the main repair here is the acceptance rule. Increasing AES key size or changing HKDF parameters would leave the one-byte check unchanged.

## Sources

- [Challenge-response login and verifier](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/PragyanCTF/2026/Crypto/Dor4_Null5/source.py)
- [Repeated-attempt solution and network helper](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/PragyanCTF/2026/Crypto/Dor4_Null5/solution.py)
