---
title: "Broken Decryptor: the byte that never appears"
description: "Recovering a repeated AES-CTR stream through a random mask that excludes zero."
category: "Cryptography"
event: "Hack The Box"
color: "violet"
symbol: "∅"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/HTB/Challenges/Crypto/Broken_Decryptor"
tags: ["AES-CTR", "Statistical leakage", "Nonce reuse"]
order: 107
---

## Overview

Broken Decryptor offers flag encryption, chosen-message encryption, and a decryption option that fails because of a type error. The usable encryption path restarts AES-CTR with one fixed key and IV on every call, then XORs the result with fresh random bytes.

The added mask might appear to hide the repeated stream. However, the code replaces every zero byte in that mask with `0xff`. This leaves one ciphertext value impossible at each position. Repeated samples identify that missing value and reveal the underlying byte.

## Encryption model

The server creates its key and IV once, outside the request loop. Each call to `encrypt` reconstructs the counter from that IV, so the AES stream begins at the same position:

```python
ctr = Counter.new(128, initial_value=int(iv.hex(), 16))
crypto = AES.new(key, AES.MODE_CTR, counter=ctr)
otp = os.urandom(len(data)).replace(b'\x00', b'\xff')
return xor(crypto.encrypt(data), otp)
```

For plaintext byte $P_i$, fixed stream byte $K_i$, and fresh mask byte $R_i$, the observed ciphertext is:

$$
C_i = P_i \oplus K_i \oplus R_i
$$

Since $R_i$ is never zero, $C_i$ can never equal $P_i \oplus K_i$. All other byte values remain possible. The mask is also biased: `0xff` has twice the probability of other nonzero values because both an original zero and an original `0xff` map to it.

## Recovering the fixed stream

The solution first obtains a flag ciphertext to determine its byte length. It then repeatedly requests encryption of an all-zero message of the same length. With $P_i = 0$, the forbidden ciphertext value at position $i$ is exactly $K_i$.

The script maintains a set of observed ciphertext bytes for each position. When a set contains 255 distinct values, the one absent member of the 256-byte alphabet is the stream byte:

```python
missing = set(range(256)) - seen_k[position]
```

This operation is performed separately at every position. Combining samples into one global set would lose the relationship between a byte and its fixed stream position.

## Recovering the flag

After recovering the stream, each flag sample is XORed with it. The resulting byte is $P_{flag,i} \oplus R_i$. This time the value that can never appear is the flag byte itself.

The same missing-value procedure therefore works in two stages:

| Samples | Remove or choose | Missing value |
| --- | --- | --- |
| Encryptions of zero bytes | Plaintext is zero | AES-CTR stream byte |
| Flag encryptions | XOR out the recovered stream | Flag plaintext byte |

Fresh masks do not prevent this leakage. Every mask is fresh under the same restricted distribution, and its forbidden value remains stable across samples. The first stage identifies the fixed transformation; the second removes it before analyzing the secret plaintext.

## Sampling limits

> [!WARNING]
> A missing value is conclusive only after all 255 allowed values have been observed at that position. With fewer observations, several candidates may remain.

The repository solution uses a maximum of 4,000 samples per stage and checks progress every 250 requests. That cap is an implementation choice, not a mathematical guarantee. Random sampling can leave gaps, especially when many positions must all be solved.

The script warns if a position has multiple candidates, then chooses the smallest remaining value. Such a choice is a guess and can corrupt the recovered result. A stricter implementation should preserve an unresolved status or gather more samples rather than silently treating the minimum as proven.

## Result and remediation

The supplied code supports the statistical recovery method and contains a complete client solution. No live service was queried for this article, and the sample count needed for a particular run is not reported as measured.

> [!FIX]
> Use a standard authenticated encryption mode with a unique nonce for each message. Do not modify random bytes to remove particular values or add an improvised masking layer.

The broken decrypt option calls `.encode()` on bytes, but repairing that exception does not resolve the encryption leak. The repeated counter state and restricted mask distribution need separate correction. Randomness should follow the construction's specification, including the possibility of zero bytes when those bytes are part of the required uniform distribution.

## Sources

- [Encryption and request handlers](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/HTB/Challenges/Crypto/Broken_Decryptor/challenge.py)
- [Sampling solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/HTB/Challenges/Crypto/Broken_Decryptor/solve.py)
