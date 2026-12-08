import cv2
import numpy as np
import matplotlib.pyplot as plt


# 1. READ IMAGES

def read_images(image_path):
    gray = cv2.imread(image_path, 0)
    img = cv2.imread(image_path)

    if gray is None or img is None:
        raise ValueError("Image not found")

    flat = gray.ravel()

    print("gray.shape:", gray.shape)
    print("flat.shape:", flat.shape)

    return gray, img


# 2. HISTOGRAM WITH PLT.HIST

def matplotlib_histogram(gray):

    plt.hist(gray.ravel(), bins=256, range=(0, 256))
    plt.title("plt.hist")
    plt.xlabel("Pixel intensity (0-255)")
    plt.ylabel("Number of pixels")


# 3. MANUAL COUNTING

def manual_histogram(gray):

    hist_manual = np.zeros(256, dtype=int)

    for row in gray:
        for pixel in row:
            hist_manual[pixel] += 1

    plt.plot(hist_manual)
    plt.title("Manual Counting Histogram")
    plt.xlabel("Pixel intensity")
    plt.ylabel("Number of pixels")


# 4. GRAYSCALE HISTOGRAM

def grayscale_histogram(gray):

    hist = cv2.calcHist(
        [gray], [0], None, [256], [0, 256]
    )

    print("hist.shape:", hist.shape)
    print("pixels with value 0:", hist[0])

    plt.plot(hist)
    plt.xlim([0, 256])
    plt.title("calcHist (gray)")
    plt.xlabel("Pixel intensity")
    plt.ylabel("Number of pixels")


# 5. COLOR HISTOGRAM

def color_histogram(img):

    for i, col in enumerate(("b", "g", "r")):

        h = cv2.calcHist(
            [img], [i], None, [256], [0, 256]
        )

        plt.plot(h, color=col)

    plt.xlim([0, 256])
    plt.title("calcHist (color)")
    plt.xlabel("Pixel intensity")
    plt.ylabel("Number of pixels")


# 6. MASKED REGION HISTOGRAM

def masked_histogram(gray):

    mask = np.zeros(gray.shape, np.uint8)
    mask[50:150, 50:150] = 255

    hist_masked = cv2.calcHist(
        [gray], [0], mask, [256], [0, 256]
    )

    plt.plot(hist_masked)
    plt.title("Masked Region Histogram")


# 7. STUDENT PRACTICE TASKS

# Task 1: 16-bin histogram

def histogram_16_bins(gray):

    hist16 = cv2.calcHist(
        [gray], [0], None, [16], [0, 256]
    )

    print("Task 1 - 16-bin hist shape:", hist16.shape)

    return hist16


# Task 2: Verify total pixel count

def verify_total_pixels(gray):

    hist_all = cv2.calcHist(
        [gray], [0], None, [256], [0, 256]
    )

    print(
        "Task 2 - hist.sum() vs H*W:",
        hist_all.sum(),
        gray.shape[0] * gray.shape[1]
    )

    return (
        hist_all.sum(),
        gray.shape[0] * gray.shape[1]
    )


# Task 3: Top half histogram

def top_half_histogram(gray):

    mask_top = np.zeros(gray.shape, np.uint8)

    mask_top[:gray.shape[0] // 2, :] = 255

    top_hist = cv2.calcHist(
        [gray], [0], mask_top, [256], [0, 256]
    )

    print("Task 3 - Top half pixels:", top_hist.sum())

    return top_hist