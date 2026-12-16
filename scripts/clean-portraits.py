"""Clean hard crop edges on the full-body portraits.

Not idempotent: run once on the original PNGs. A second run feathers the
already-softened edge again.

- myrrha: drop the leftover figure sliver on the far left (keeps the bass
  headstock, which sits higher), and fade the straight right-hand cut.
- shion, luciel: the same short alpha feather where a long vertical cut
  meets transparency. leila and jin have no comparable cut.
"""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / "public" / "portraits"
FEATHER = 14


def load(name: str) -> np.ndarray:
    return np.array(Image.open(ROOT / f"{name}.png").convert("RGBA"))


def save(name: str, pixels: np.ndarray) -> None:
    Image.fromarray(pixels).save(ROOT / f"{name}.png")


def feather_column(pixels: np.ndarray, x_cut: int, radius: int = FEATHER, min_rows: int = 80) -> int:
    alpha = pixels[:, :, 3]
    height, width = alpha.shape
    if x_cut < radius or x_cut >= width - 1:
        return 0
    hard = (alpha[:, x_cut] > 160) & (alpha[:, x_cut + 1] < 40)
    rows = np.flatnonzero(hard)
    if rows.size < min_rows:
        return 0
    for y in rows:
        for x in range(x_cut - radius + 1, x_cut + 1):
            fade = (x_cut - x) / radius
            alpha[y, x] = np.uint8(min(int(alpha[y, x]), int(alpha[y, x] * fade)))
    pixels[:, :, 3] = alpha
    return int(rows.size)


def clear_myrrha_sliver(pixels: np.ndarray) -> int:
    """Remove the cropped strip on the left without touching the headstock."""
    alpha = pixels[:, :, 3]
    region = alpha[248:666, :22]
    removed = int((region > 0).sum())
    region[:] = 0
    alpha[248:666, :22] = region
    pixels[:, :, 3] = alpha
    return removed


def main() -> None:
    myrrha = load("myrrha")
    removed = clear_myrrha_sliver(myrrha)
    faded = feather_column(myrrha, 223)
    save("myrrha", myrrha)
    print(f"myrrha sliver pixels {removed}, feathered rows {faded}")

    for name, column in (("shion", 241), ("luciel", 232)):
        pixels = load(name)
        rows = feather_column(pixels, column)
        if rows:
            save(name, pixels)
        print(f"{name} feathered rows {rows}")


if __name__ == "__main__":
    main()
