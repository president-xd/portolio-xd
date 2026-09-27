---
title: "Not Just a Hobby: Verilog width rules and hidden pixels"
description: "Reconstructing a coordinate image by distinguishing truncated sized literals from impossible comparisons."
category: "Reverse engineering"
event: "LA CTF 2026"
color: "blue"
symbol: "▦"
source: "https://github.com/president-xd/Writeups/tree/6f0bd440890f011879097b4b26d75748f82529b0/laCTF/2026/Mics/not-just-a-hobby"
tags: ["Verilog", "Integer widths", "Image reconstruction"]
order: 106
---

## Overview

Not Just a Hobby supplies a Verilog module with thousands of coordinate comparisons. Some constants are ordinary decimal integers; others use seven-bit decimal syntax such as `7'd588`. Correctly interpreting that difference reveals the pixel positions encoded in the source.

The repository solution parses the comparison pairs and draws a 128 by 128 image. It does not compile the module or simulate the complete hardware output. Its purpose is to reconstruct the set of coordinates for which the large condition is true.

## Input widths define the coordinate space

The module begins with two seven-bit inputs:

```verilog
module v (
    input [6:0] x,
    input [6:0] y,
    output reg [3:0] vga_r,
    output reg [3:0] vga_g,
    output reg [3:0] vga_b
);
```

Both coordinates can represent values from 0 through 127. The condition contains expressions such as:

```verilog
(x == 7'd588 && y == 43)
(x == 482 && y == 7'd513)
```

These two pairs require different treatment. A sized literal is constrained by its written width. `7'd588` keeps the lowest seven bits, so its value is $588 \bmod 128 = 76$. The first pair therefore contributes the point `(76, 43)`.

The plain integer `482` is not a seven-bit literal. The comparison does not silently reduce that constant modulo 128 merely because `x` is seven bits wide. Since `x` cannot equal 482, the second pair is false regardless of the value represented by `7'd513`.

## Extracting valid pairs

The Python solution records whether each number has the `7'd` prefix:

```python
pattern = re.compile(
    r"\(x\s*==\s*(7'd)?(\d+)\s*&&\s*"
    r"y\s*==\s*(7'd)?(\d+)\)"
)
```

For a prefixed number, it keeps the lowest seven bits using `value & 0x7F`. For a plain number above 127, it skips the entire pair. Plain numbers within the coordinate range are used directly. The same rule is applied independently to both axes.

| Literal | Interpretation | Coordinate effect |
| --- | --- | --- |
| `7'd588` | Seven-bit value, truncated to 76 | Valid coordinate 76 |
| `43` | Ordinary integer within range | Valid coordinate 43 |
| `482` | Ordinary integer outside input range | Comparison cannot match |
| `7'd513` | Seven-bit value, truncated to 1 | Valid only if the other comparison can match |

> [!TIP]
> Preserve literal syntax when extracting constants. Keeping only the decimal digits loses the information needed to distinguish real pixels from impossible comparisons.

## Building the image

The valid pairs are inserted into a Python set. This removes duplicate coordinates, which is appropriate because repeating the same condition does not change membership in the pixel set.

The solution creates a white 128 by 128 image and paints each recovered coordinate black. It then scales the result by four with nearest-neighbor interpolation. Nearest-neighbor scaling keeps individual pixels sharp; interpolating between colors would make small text harder to inspect.

The script also prints coordinate bounds and an ASCII representation of nonempty rows. These are useful checks for orientation and unexpected points. They do not change the underlying interpretation of the Verilog constants.

## Evidence and interpretation limits

The repository contains `v.v`, the extraction script, and a generated `flag_image.png`. These artifacts support the coordinate reconstruction method. The source path and image output path in the script are specific to the original workstation, so they need to be replaced when reproducing the process elsewhere.

The module assigns black channel values when the condition matches but does not include a corresponding `else` branch that initializes a white background. The Python image therefore represents the predicate's matching coordinates, not a cycle-accurate simulation of the VGA output or its latch behavior. Stating that limit avoids attributing hardware behavior to a visualization helper.

## Correctness and remediation

> [!FIX]
> In hardware code, use explicit widths intentionally, keep constants within range, and initialize combinational outputs on every path. Treat truncation and incomplete-assignment warnings as issues to review.

For reverse engineering, the corresponding lesson is to model the language's type and width rules before simplifying expressions. A blanket modulo operation would turn decoy comparisons into false pixels. A parser should also reject unsupported forms instead of guessing how negative values, other bases, or differently sized literals behave. The supplied regular expression is appropriate to this challenge's syntax, not a general Verilog interpreter.

## Sources

- [Verilog coordinate module](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/laCTF/2026/Mics/not-just-a-hobby/v.v)
- [Coordinate extraction solution](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/laCTF/2026/Mics/not-just-a-hobby/solve_verilog.py)
- [Stored output image](https://github.com/president-xd/Writeups/blob/6f0bd440890f011879097b4b26d75748f82529b0/laCTF/2026/Mics/not-just-a-hobby/flag_image.png)
