
import cv2
import numpy as np
import matplotlib.pyplot as plt


# 1. READ IMAGE

def read_image(image_path):

    bgr_image = cv2.imread(image_path)

    if bgr_image is None:
        raise ValueError("Image not found")

    image = cv2.cvtColor(
        bgr_image, cv2.COLOR_BGR2RGB
    )

    print("Input image shape:", image.shape)
    print("Max pixel value:", image.max())

    return image


# 2. 5-BIT QUANTIZATION (32 LEVELS)

def quantization_5bit(image):

    bins_5 = np.linspace(
        0, image.max(), 2**5
    )

    image1_digitization = np.digitize(
        image, bins_5
    )

    image1_digitization = (
        np.vectorize(
            bins_5.tolist().__getitem__
        )(image1_digitization - 1).astype(int)
    )

    return image1_digitization


# 3. 4-BIT QUANTIZATION (16 LEVELS)

def quantization_4bit(image):

    bins_4 = np.linspace(
        0, image.max(), 2**4
    )

    image2_digitization = np.digitize(
        image, bins_4
    )

    image2_digitization = (
        np.vectorize(
            bins_4.tolist().__getitem__
        )(image2_digitization - 1).astype(int)
    )

    return image2_digitization


# 4. 3-BIT QUANTIZATION (8 LEVELS)

def quantization_3bit(image):

    bins_3 = np.linspace(
        0, image.max(), 2**3
    )

    image3_digitization = np.digitize(
        image, bins_3
    )

    image3_digitization = (
        np.vectorize(
            bins_3.tolist().__getitem__
        )(image3_digitization - 1).astype(int)
    )

    return image3_digitization


# 5. 2-BIT QUANTIZATION (4 LEVELS)

def quantization_2bit(image):

    bins_2 = np.linspace(
        0, image.max(), 2**2
    )

    image4_digitization = np.digitize(
        image, bins_2
    )

    image4_digitization = (
        np.vectorize(
            bins_2.tolist().__getitem__
        )(image4_digitization - 1).astype(int)
    )

    return image4_digitization


# 6. DISPLAY ALL QUANTIZATION RESULTS

def compare_quantization(image):

    image1_digitization = quantization_5bit(image)

    image2_digitization = quantization_4bit(image)

    image3_digitization = quantization_3bit(image)

    image4_digitization = quantization_2bit(image)

    fig = plt.figure(figsize=(15, 6))

    plt.subplot(2, 3, 1)
    plt.imshow(image)
    plt.title("Original (8-bit / 256 levels)")
    plt.axis("off")

    plt.subplot(2, 3, 2)
    plt.imshow(image1_digitization)
    plt.title("5-bit Quantization (32 levels)")
    plt.axis("off")

    plt.subplot(2, 3, 3)
    plt.imshow(image2_digitization)
    plt.title("4-bit Quantization (16 levels)")
    plt.axis("off")

    plt.subplot(2, 3, 4)
    plt.imshow(image3_digitization)
    plt.title("3-bit Quantization (8 levels)")
    plt.axis("off")

    plt.subplot(2, 3, 5)
    plt.imshow(image4_digitization)
    plt.title("2-bit Quantization (4 levels)")
    plt.axis("off")

    plt.tight_layout()

    return fig


# 7. STUDENT LAB TASK
# 2-BIT & 1-BIT QUANTIZATION ON NUMPY ARRAY

def student_task():

    test_image = np.array(
        [[0, 50, 100, 150, 200, 255]]
    )

    print("Input array:")
    print(test_image)

    # 2-bit Quantization

    bins_task_2 = np.linspace(
        0, test_image.max(), 2**2
    )

    task_2bit = np.digitize(
        test_image, bins_task_2
    )

    task_2bit = (
        np.vectorize(
            bins_task_2.tolist().__getitem__
        )(task_2bit - 1).astype(int)
    )

    print("2-bit result:")
    print(task_2bit)

    # 1-bit Quantization

    bins_task_1 = np.linspace(
        0, test_image.max(), 2**1
    )

    task_1bit = np.digitize(
        test_image, bins_task_1
    )

    task_1bit = (
        np.vectorize(
            bins_task_1.tolist().__getitem__
        )(task_1bit - 1).astype(int)
    )

    print("1-bit result:")
    print(task_1bit)

    return test_image, task_2bit, task_1bit
