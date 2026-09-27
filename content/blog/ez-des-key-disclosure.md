---
title: "ez_des: disclosed keys and a reproducible shuffle"
description: "Tracing how a downloadable key list, an exposed shuffle seed, and repeated DES keys make decryption direct."
category: "Cryptography"
event: "DreamHack Wargames"
color: "blue"
symbol: "DES"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/DreamHack/Wargames/Crypto/ez_des"
tags: ["DES", "Key management", "Metadata disclosure"]
order: 301
---

## Overview

The ez_des challenge encrypts a 400-byte message in fifty eight-byte blocks. Each block uses one key from a list of fifty DES keys. The list is shuffled before encryption, giving the impression that recovering the key order is an additional obstacle.

The web application exposes every ingredient needed for decryption. Its `/keys` route serves the key file. Its `/download` route returns the ciphertext and sends the exact shuffle seed in a response header. The remaining task is to reproduce the order and reverse each block operation.

## Inspect the complete data flow

`read_flag` loads the flag, appends the byte `A` until the message reaches 400 bytes, and truncates anything longer. `read_keys` requires exactly fifty keys, each eight bytes long. `encrypt_flag` builds the index list `0` through `49`, seeds Python's pseudorandom generator, and shuffles that list.

The ciphertext remains in plaintext block order. Only the selection of keys changes. This distinction matters: rearranging the ciphertext blocks would introduce an unnecessary second permutation and corrupt the reconstructed message.

The download route exposes the seed directly:

```python
seed = int(time.time())
ct = encrypt_flag(pt, keys, seed)
resp.headers['X-Used-Seed'] = str(seed)
```

No timestamp search is needed for this implementation. Reading the response header gives the same integer that controlled the shuffle.

## Simplify the block operation

The function called `triple_des_ede` performs three operations using the same key:

```python
c1 = DES.new(key, DES.MODE_ECB).encrypt(block)
c2 = DES.new(key, DES.MODE_ECB).decrypt(c1)
c3 = DES.new(key, DES.MODE_ECB).encrypt(c2)
```

For a fixed key, encryption and decryption are inverse permutations. The middle operation cancels the first one. In notation, $E_K(D_K(E_K(P)))=E_K(P)$.

Each block therefore has the same result as a single DES encryption. Reversing the full three-step expression works, but one DES decryption produces the same plaintext more directly. This observation simplifies the solution; it is not necessary to recover any unknown key because the application already serves them.

## Reconstruct and decrypt

The repository solution downloads the two files, parses the seed, and repeats the shuffle. Once those inputs are available locally, the core calculation is small:

```python
indices = list(range(50))
random.Random(seed).shuffle(indices)

blocks = [ciphertext[i:i + 8]
          for i in range(0, len(ciphertext), 8)]
plaintext = b"".join(
    DES.new(keys[indices[i]], DES.MODE_ECB).decrypt(block)
    for i, block in enumerate(blocks)
)
```

The checked-in downloader uses zero as a fallback when the seed header is absent. A reproduction should instead require the header and reject malformed values. Silently choosing a different seed produces a plausible permutation of valid keys while losing the link to the encryption request that created the downloaded ciphertext.

Using a separate `Random` instance keeps this reconstruction independent of unrelated random calls elsewhere in a script. Compatibility with the challenge's shuffle behavior still matters. Check the number of keys, the ciphertext length, and the block boundaries before interpreting output as text.

## Validation and limits

An offline fixture used fifty deterministic sample keys, a fixed seed, and a 400-byte message. For every block, the three-step expression equaled single DES encryption. Repeating the shuffle and decrypting recovered the complete fixture message.

The original live service was not contacted. The source provides the attack path, but this article does not claim a fresh recovery of its deployed flag.

> [!WARNING]
> The repository removes padding with `rstrip(b'A')`. That removes every trailing `A`, including any that originally belonged to the flag. Preserve the full plaintext and use the challenge format or a known length to identify its actual boundary.

## Remediation

Keep encryption keys outside downloadable application resources. Do not use a public permutation as a substitute for key secrecy. Replace the custom DES construction with a maintained authenticated encryption implementation and a documented message format. Randomizing the shuffle or hiding its seed would leave the exposed key list and unauthenticated block design unresolved.

## Source files

- [Flask application and encryption function](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/DreamHack/Wargames/Crypto/ez_des/source.py)
- [Repository decryption script](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/DreamHack/Wargames/Crypto/ez_des/solution.py)
