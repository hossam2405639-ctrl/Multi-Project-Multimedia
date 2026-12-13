import cv2
import numpy as np
import pywt
import matplotlib.pyplot as plt


# 1. READ IMAGE (GRAYSCALE)

def read_image(image_path):

    image = cv2.imread(
        image_path, cv2.IMREAD_GRAYSCALE
    )

    if image is None:
        raise ValueError("Image not found")

    print(
        "Loaded grayscale image shape:",
        image.shape,
        "dtype:",
        image.dtype
    )

    return image


# 2. DISPLAY HELPERS

def show_bands(cA, cH, cV, cD, title_prefix=""):

    bands = [
        (cA, f"{title_prefix}cA (Approximation)"),
        (cH, f"{title_prefix}cH (Horizontal)"),
        (cV, f"{title_prefix}cV (Vertical)"),
        (cD, f"{title_prefix}cD (Diagonal)")
    ]

    fig = plt.figure(figsize=(8, 6))

    for i, (band, label) in enumerate(bands, 1):

        plt.subplot(2, 2, i)
        plt.imshow(band, cmap="gray")
        plt.title(label)
        plt.xticks([])
        plt.yticks([])

    plt.tight_layout()

    return fig


def show_image(image, title):

    fig = plt.figure(figsize=(5, 4))

    plt.imshow(image, cmap="gray")
    plt.title(title)
    plt.xticks([])
    plt.yticks([])

    return fig


# 3. SINGLE-LEVEL 2D DWT

def single_level_dwt(image):

    c = pywt.dwt2(image, "db5")

    cA = c[0]
    (cH, cV, cD) = c[1]

    return show_bands(
        cA, cH, cV, cD,
        title_prefix="Level 1 · "
    )


# 4. SINGLE-LEVEL RECONSTRUCTION

def single_level_reconstruction(image):

    c = pywt.dwt2(image, "db5")

    image_rec = pywt.idwt2(c, "db5")

    return show_image(
        image_rec,
        "Reconstructed with pywt.idwt2"
    )


# 5. MULTI-LEVEL 2D DWT (3 LEVELS)

def multi_level_dwt(image):

    coeffs = pywt.wavedec2(
        image, "db5", level=3
    )

    cA3 = coeffs[0]
    (cH3, cV3, cD3) = coeffs[1]

    return show_bands(
        cA3, cH3, cV3, cD3,
        title_prefix="Level 3 · "
    )


# 6. MULTI-LEVEL RECONSTRUCTION (3 LEVELS)

def multi_level_reconstruction(image):

    coeffs = pywt.wavedec2(
        image, "db5", level=3
    )

    img_rec_multi = pywt.waverec2(
        coeffs, "db5"
    )

    return show_image(
        img_rec_multi,
        "Reconstructed with pywt.waverec2 (3 Levels)"
    )


# 7. STUDENT TASK
# 2x2 BLOCKS WITH HAAR WAVELET

def student_task():

    blocks = [
        np.array([[1, 2], [3, 4]]),
        np.array([[9, 9], [0, 0]])
    ]

    results = []

    for block in blocks:

        cA, (cH, cV, cD) = pywt.dwt2(
            block, "haar"
        )

        print("2x2 Block:", block.tolist())
        print("cA:", cA, "cH:", cH, "cV:", cV, "cD:", cD)

        results.append((block, cA, cH, cV, cD))

    return results
