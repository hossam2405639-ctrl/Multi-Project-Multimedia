import cv2
import numpy as np
import matplotlib.pyplot as plt


# 1. READ IMAGE

def read_image(image_path):

    bgr_image = cv2.imread(image_path)

    if bgr_image is None:
        raise ValueError("Image not found")

    print("Input image shape:", bgr_image.shape)

    return bgr_image


# 2. CMY COLOR MODEL

def convert_to_cmy(bgr_image):

    bgr_normalized = bgr_image / 255.0

    B, G, R = cv2.split(bgr_normalized)

    C = 1.0 - R
    M = 1.0 - G
    Y = 1.0 - B

    cmy_image = cv2.merge([C, M, Y])

    cmy_uint8 = np.round(
        cmy_image * 255.0
    ).astype(np.uint8)

    return cmy_uint8


# 3. CMYK COLOR MODEL

def convert_to_cmyk(bgr_image):

    rgb_image = cv2.cvtColor(
        bgr_image, cv2.COLOR_BGR2RGB
    )

    rgb_normalized = rgb_image / 255.0

    r, g, b = cv2.split(rgb_normalized)

    # Calculate Black Channel

    k = 1.0 - np.maximum(
        np.maximum(r, g), b
    )

    # Prevent division by zero

    eps = 1e-10

    c = (1.0 - r - k) / (1.0 - k + eps)
    m = (1.0 - g - k) / (1.0 - k + eps)
    y = (1.0 - b - k) / (1.0 - k + eps)

    cmyk_image = cv2.merge([c, m, y, k])

    cmyk_uint8 = np.round(
        cmyk_image * 255.0
    ).astype(np.uint8)

    return cmyk_image, cmyk_uint8


# 4. CMYK INK SEPARATIONS

def cmyk_separations(bgr_image):

    cmyk_image, cmyk_uint8 = convert_to_cmyk(
        bgr_image
    )

    c, m, y, k = cv2.split(cmyk_image)

    fig, axes = plt.subplots(
        1, 4, figsize=(14, 3.5)
    )

    channels = [
        ("Cyan (C)", c),
        ("Magenta (M)", m),
        ("Yellow (Y)", y),
        ("Black (K)", k)
    ]

    for ax, (title, ch) in zip(axes, channels):

        ax.imshow(ch, cmap="gray_r")

        ax.set_title(
            title,
            fontsize=12,
            fontweight="bold"
        )

        ax.axis("off")

    plt.suptitle(
        "CMYK Individual Ink Separations (Darker = More Ink)",
        fontsize=14,
        y=1.02
    )

    plt.tight_layout()

    return fig


# 5. RECONSTRUCT RGB FROM CMYK

def reconstruct_rgb(bgr_image):

    cmyk_image, cmyk_uint8 = convert_to_cmyk(
        bgr_image
    )

    reconstructed_rgb = (
        255.0
        * (1.0 - cmyk_image[..., :3])
        * (1.0 - cmyk_image[..., 3:])
    )

    reconstructed_rgb = np.round(
        reconstructed_rgb
    ).astype(np.uint8)

    return reconstructed_rgb


# 6. STUDENT PRACTICE TASK
# SINGLE-PIXEL RGB TO CMYK CONVERTER

def rgb_to_cmyk(r, g, b):

    rn, gn, bn = (
        r / 255.0,
        g / 255.0,
        b / 255.0
    )

    k_val = 1.0 - max(rn, gn, bn)

    denominator = 1.0 - k_val + 1e-10

    c_val = (1.0 - rn - k_val) / denominator

    m_val = (1.0 - gn - k_val) / denominator

    y_val = (1.0 - bn - k_val) / denominator

    return c_val, m_val, y_val, k_val


# 7. VERIFY STANDARD COLORS

def verify_colors():

    test_colors = [
        ("Pure White", (255, 255, 255)),
        ("Pure Black", (0, 0, 0)),
        ("Pure Red", (255, 0, 0)),
        ("Pure Green", (0, 255, 0)),
        ("Pure Blue", (0, 0, 255)),
        ("Yellow", (255, 255, 0))
    ]

    for name, (cr, cg, cb) in test_colors:

        c_out, m_out, y_out, k_out = rgb_to_cmyk(
            cr, cg, cb
        )

        print(
            f"{name:12} "
            f"RGB({cr}, {cg}, {cb}) -> "
            f"CMYK({c_out:.2f}, "
            f"{m_out:.2f}, "
            f"{y_out:.2f}, "
            f"{k_out:.2f})"
        )