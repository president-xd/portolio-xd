---
title: "normal-el-gamal: translating a protected ciphertext"
description: "Recovering hidden curve parameters and using ElGamal's additive structure to reverse a filtered decryption response."
category: "Cryptography"
event: "FlagYard Training Labs"
color: "mint"
symbol: "EC"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/FlagYard/Training_Labs/Crypto/normal-el-gamal"
tags: ["ElGamal", "Chosen ciphertext", "Elliptic curves"]
order: 305
---

## Overview

The normal-el-gamal challenge encrypts a message as a point on an elliptic curve. It offers encryption and decryption operations, but refuses to decrypt the protected ciphertext and several closely related inputs. The curve parameters are imported from a secret module rather than printed directly.

The solution uses two properties. Returned points reveal algebraic relations that can recover the curve parameters. More importantly, raw ElGamal ciphertexts are malleable: adding a known point to one ciphertext component adds the same point to the decrypted message.

## Read the encryption equation

For private scalar $x$, base point $G$, and public point $A=xG$, the encryption code chooses a fresh scalar $k$ and returns:

$$
C_1=kG,\qquad C_2=kA+M.
$$

Decryption calculates $M=C_2-xC_1$. The message encoding places the integer in the upper bits of the point's x-coordinate. A counter occupies the lowest eight bits, so decoding computes `x_coordinate >> 8`.

The service rejects inputs whose second component shares either coordinate with the protected second component. It also rejects a result that decodes directly to the flag integer. These checks compare specific values rather than authenticate the ciphertext's origin.

## Recover the hidden curve

Encrypt several small integers and decrypt those ordinary ciphertexts. Each successful result supplies a point $(x_i,y_i)$ on the same curve:

$$
y_i^2=x_i^3+ax_i+b\pmod p.
$$

Define $t_i=y_i^2-x_i^3$. Taking differences eliminates $b$; combining two differences eliminates $a$:

$$
(t_i-t_j)(x_k-x_l)-(t_k-t_l)(x_i-x_j)=0\pmod p.
$$

Each nonzero integer expression is a multiple of the unknown field modulus. The repository takes their GCD, removes several small cofactors, and solves for $a$ and $b$ using two points with distinct x-coordinates.

The result needs validation. A GCD can contain an extra factor, and a degenerate point selection can provide no useful relation. Require a prime candidate modulus before using the solution's Fermat-based inverse helper, then verify the curve equation against all collected points and the protected ciphertext components before using it for point arithmetic.

## Shift the protected message

Obtain a known point $T$ through a permitted encrypt-then-decrypt request. The repository initially uses the encoding of zero, with a fallback to another small message if necessary. Construct:

$$
C'_1=C_1,\qquad C'_2=C_2+T.
$$

The oracle's result is then:

$$
M'=C'_2-xC'_1=M+T.
$$

Subtract the known point locally to recover $M$. Its x-coordinate yields the original message integer after removing the eight counter bits.

```python
shifted_c2 = ec_add(C2, known_point, p, a)
shifted_message = decrypt_oracle(C1, shifted_c2)
message_point = ec_sub(shifted_message, known_point, p, a)
message_integer = message_point[0] >> 8
```

These are elliptic curve operations. Adding the coordinate integers independently would not implement the same transformation.

## Validation and limits

A synthetic local curve test exercised the repository's GCD parameter recovery and point arithmetic. It recovered the fixture's $p$, $a$, and $b$, then reversed a ciphertext translation to recover the original point. No original service was contacted.

> [!NOTE]
> Some translations may trigger the coordinate filter, map to the point at infinity, or decode to the protected integer. Choose another known point and validate the response instead of assuming every translation is accepted.

The oracle prints both coordinates of the decrypted point. That response is needed for local point subtraction. A response containing only the decoded message integer would discard the counter and the y-coordinate, so this exact reconstruction could not simply treat it as the same point without additional work.

The private scalar is not recovered by this method. A usable decryption oracle and the additive relation are sufficient to recover the protected message.

## Remediation

Use a standard authenticated hybrid encryption construction rather than raw ElGamal with a public decryption oracle. Authentication must bind the entire ciphertext. Hiding curve parameters or rejecting selected coordinates does not remove the algebraic relationship between permitted and protected inputs. Validate points and subgroup membership as part of a complete implementation, while recognizing that those checks alone do not prevent this translation.

## Source files

- [Encryption, encoding, and decryption filters](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/FlagYard/Training_Labs/Crypto/normal-el-gamal/challenge.sage)
- [Curve recovery and translation solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/FlagYard/Training_Labs/Crypto/normal-el-gamal/solution.py)
