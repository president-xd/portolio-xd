---
title: "Amo's AES Server: reversing CBC through two oracles"
description: "Recovering a protected plaintext by combining reversed CBC operations with a block filter bypass."
category: "Cryptography"
event: "DreamHack Wargames"
color: "violet"
symbol: "AES"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/DreamHack/Wargames/Crypto/Amo%27s-AES-Server"
tags: ["AES", "CBC", "Encryption oracles"]
order: 300
---

## Overview

Amo's AES Server exposes two AES operations under one key and one IV. Their names are reversed: `encrypt` performs CBC decryption, while `decrypt` performs CBC encryption. The protected flag passes through the first operation. Recovering it therefore requires CBC encryption of the published blocks.

The server tries to prevent that direct request by rejecting inputs that contain a protected block. The restriction checks submitted bytes, but CBC also combines each block with a chaining value. An allowed input can consequently produce the same internal AES input as a forbidden block.

## Relevant implementation

The challenge defines its operations as follows:

```python
encrypt = lambda pt: AES.new(key, AES.MODE_CBC, iv).decrypt(pt)
decrypt = lambda ct: AES.new(key, AES.MODE_CBC, iv).encrypt(ct)

flag_enc = encrypt(pad(flag, BLOCK_SIZE))
```

Only the second operation applies `isvalid`. The first accepts arbitrary complete blocks. Both reuse the same IV, which is necessary for the reconstruction below. The key remains unknown throughout the calculation.

## Recover the IV

Let $D_K$ denote AES block decryption. Submit two identical blocks $X \Vert X$ to the unrestricted operation. CBC decryption returns:

$$
Y_0 = D_K(X) \oplus IV,
\qquad Y_1 = D_K(X) \oplus X.
$$

XOR cancels the repeated AES output, leaving:

$$
IV = Y_0 \oplus Y_1 \oplus X.
$$

With an all-zero block, the last term disappears. This reveals the IV through the oracle's construction. It does not reveal the AES key or require guessing one.

## Reconstruct the protected plaintext

Call the published protected blocks $F_i$. The inverse operation must produce blocks satisfying $P_i = E_K(F_i \oplus P_{i-1})$, with $P_{-1}=IV$.

Choose an allowed dummy block $D$. One call to the restricted CBC encryption operation provides $C_D=E_K(D\oplus IV)$. For each target AES input $T=F_i\oplus P_{i-1}$, construct a second block $X=T\oplus C_D$. Encrypting $D\Vert X$ then gives:

$$
C_1 = E_K(X\oplus C_D)=E_K(T).
$$

The second output block is exactly the next recovered plaintext block. The following excerpt expresses the reconstruction after the dummy block and its output have been obtained:

```python
previous = recovered_iv
plaintext = b""

for protected_block in protected_blocks:
    target = xor(protected_block, previous)
    second_input = xor(target, dummy_output)
    result = cbc_encrypt_oracle(dummy + second_input)
    previous = result[16:32]
    plaintext += previous
```

The submitted second block must also pass the filter. If it collides with protected bytes, choose another dummy, obtain its first output, and recalculate the input. The repository solution includes this retry logic.

If one dummy works for every target, the requests are easy to account for: one retrieves the protected value, one recovers the IV, one obtains the dummy output, and one reconstructs each protected block. Collisions add retry requests. This is an oracle calculation, so a fast local AES implementation alone does not determine the time needed by a network reproduction.

## Validation and implementation details

An offline fixture reproduced the reversed CBC functions, the original block filter, and a padded sample flag. The reconstruction recovered the exact fixture plaintext. This checks the algebra without contacting the original challenge service.

> [!NOTE]
> `isvalid` pads its argument before comparing blocks, but the actual CBC operation receives the original argument. Reproducing only the obvious input-block checks would miss that extra filter condition.

The membership test searches the entire protected byte string, including matches that cross its block boundaries. Test the submitted blocks with that exact rule. Padding also adds a full block to every aligned request; if that padding block is forbidden, changing the dummy cannot fix the rejection. After reconstructing all output blocks, validate and remove the original PKCS#7 padding before decoding the message.

The checked-in network script also waits for `Get Flag]`, while the supplied menu prints `[3] Get Flag`. That prompt mismatch needs adjustment when using these two files together. The cryptographic construction and the transport code should be checked separately.

## Remediation

Use an authenticated encryption interface with a clear encryption and decryption contract. Do not expose raw block transformations under the same secret key used to protect application data. A blacklist of selected ciphertext blocks cannot account for algebraically equivalent inputs created by CBC chaining. Renaming the two functions would improve clarity, but would not remove the underlying oracle exposure.

## Source files

- [Challenge and block filter](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/DreamHack/Wargames/Crypto/Amo%27s-AES-Server/source.py)
- [Repository reconstruction script](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/DreamHack/Wargames/Crypto/Amo%27s-AES-Server/solution.py)
