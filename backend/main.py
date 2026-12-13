
import os
import tempfile
from io import BytesIO
from threading import Lock

import cv2
import numpy as np
import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt

from fastapi import FastAPI, File, HTTPException, UploadFile, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from sessions import session04_digital_images as s04
from sessions import session05 as s05
from sessions import session06_color_models as s06
from sessions import session07_image_quantization as s07
from sessions import session09_wavelet_transform as s09


app = FastAPI(title="Multi Project API")

plot_lock = Lock()

# Frontend addresses allowed to call the API.
# When hosting, set ALLOWED_ORIGINS to the frontend URL
# (several URLs separated by commas).

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
] + [
    origin.strip().rstrip("/")
    for origin in os.getenv("ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "project": "Multi Project",
        "sections": [
            "04 - Digital Images",
            "05 - Histograms",
            "06 - Color Models",
            "07 - Image Quantization",
            "09 - Wavelet Transform"
        ],
        "status": "Backend is running"
    }


# ==========================================
# RESPONSE HELPERS
# ==========================================

def image_response(result):

    success, encoded_image = cv2.imencode(
        ".png", result
    )

    if not success:
        raise HTTPException(
            500, "Image encoding failed"
        )

    return Response(
        content=encoded_image.tobytes(),
        media_type="image/png"
    )


def plot_response(fig):

    buffer = BytesIO()

    fig.savefig(
        buffer,
        format="png",
        dpi=120,
        bbox_inches="tight"
    )

    return Response(
        content=buffer.getvalue(),
        media_type="image/png"
    )


# ==========================================
# SESSION 04 - DIGITAL IMAGES
# ==========================================

def process_session04(img, operation):

    s04.image_properties(img)

    gray = s04.grayscale(img)

    operations = {
        "bgr": lambda: s04.bgr_image(img),
        "grayscale": lambda: gray,
        "binary": lambda: s04.binary_threshold(gray),
        "resize": lambda: s04.resize_image(img),
        "rotate": lambda: s04.rotate_image(img),
        "binary_100": lambda: s04.binary_100(gray),
        "resize_150": lambda: s04.resize_150(img),
        "rotate_180": lambda: s04.rotate_180(img)
    }

    if operation not in operations:
        raise HTTPException(
            400, "Invalid operation"
        )

    result = operations[operation]()

    return image_response(result)


# ==========================================
# SESSION 05 - HISTOGRAMS
# ==========================================

def process_session05(gray, img, operation):

    with plot_lock:

        plt.figure(figsize=(8, 5))

        try:

            if operation == "matplotlib_histogram":

                s05.matplotlib_histogram(gray)

            elif operation == "manual_histogram":

                s05.manual_histogram(gray)

            elif operation == "grayscale_histogram":

                s05.grayscale_histogram(gray)

            elif operation == "color_histogram":

                s05.color_histogram(img)

            elif operation == "masked_histogram":

                s05.masked_histogram(gray)

            elif operation == "histogram_16_bins":

                hist = s05.histogram_16_bins(gray)

                plt.bar(
                    range(16),
                    hist.ravel()
                )

                plt.title("16-Bin Histogram")
                plt.xlabel("Bin")
                plt.ylabel("Number of pixels")

            elif operation == "verify_total_pixels":

                total, expected = s05.verify_total_pixels(
                    gray
                )

                plt.bar(
                    ["Histogram Sum", "Height x Width"],
                    [float(total), int(expected)]
                )

                plt.title("Total Pixel Count")
                plt.ylabel("Number of pixels")

            elif operation == "top_half_histogram":

                hist = s05.top_half_histogram(gray)

                plt.plot(hist)
                plt.title("Top Half Histogram")
                plt.xlabel("Pixel intensity")
                plt.ylabel("Number of pixels")
                plt.xlim(0, 256)

            else:

                raise HTTPException(
                    400, "Invalid histogram operation"
                )

            plt.tight_layout()

            return plot_response(plt.gcf())

        finally:

            plt.close("all")


# ==========================================
# SESSION 06 - COLOR MODELS
# ==========================================

def process_session06(img, operation):

    # CMY Conversion

    if operation == "cmy":

        result = s06.convert_to_cmy(img)

        result = cv2.cvtColor(
            result, cv2.COLOR_RGB2BGR
        )

        return image_response(result)


    # RGB to CMYK Conversion

    elif operation == "cmyk":

        with plot_lock:

            try:

                fig = s06.show_cmyk(img)

                return plot_response(fig)

            finally:

                plt.close("all")


    # Reconstruct RGB from CMYK

    elif operation == "reconstruct_rgb":

        result = s06.reconstruct_rgb(img)

        result = cv2.cvtColor(
            result, cv2.COLOR_RGB2BGR
        )

        return image_response(result)


    else:

        raise HTTPException(
            400, "Invalid color model operation"
        )


# ==========================================
# SESSION 06 - SINGLE PIXEL CONVERTER
# ==========================================

@app.get("/rgb-to-cmyk")
def convert_pixel(
    r: int = Query(..., ge=0, le=255),
    g: int = Query(..., ge=0, le=255),
    b: int = Query(..., ge=0, le=255)
):

    c, m, y, k = s06.rgb_to_cmyk(r, g, b)

    return {
        "RGB": {
            "R": r,
            "G": g,
            "B": b
        },
        "CMYK": {
            "C": round(c, 4),
            "M": round(m, 4),
            "Y": round(y, 4),
            "K": round(k, 4)
        }
    }


# ==========================================
# SESSION 06 - VERIFY STANDARD COLORS
# ==========================================

@app.get("/verify-colors")
def verify_colors():

    s06.verify_colors()

    test_colors = [
        ("Pure White", (255, 255, 255)),
        ("Pure Black", (0, 0, 0)),
        ("Pure Red", (255, 0, 0)),
        ("Pure Green", (0, 255, 0)),
        ("Pure Blue", (0, 0, 255)),
        ("Yellow", (255, 255, 0))
    ]

    results = []

    for name, (r, g, b) in test_colors:

        c, m, y, k = s06.rgb_to_cmyk(r, g, b)

        results.append({
            "color": name,
            "RGB": [r, g, b],
            "CMYK": [
                round(c, 4),
                round(m, 4),
                round(y, 4),
                round(k, 4)
            ]
        })

    return results


# ==========================================
# SESSION 07 - IMAGE QUANTIZATION
# ==========================================

def process_session07(image, operation):

    # Compare all quantization levels

    if operation == "compare_quantization":

        with plot_lock:

            try:

                fig = s07.compare_quantization(image)

                return plot_response(fig)

            finally:

                plt.close("all")


    # Individual quantization operations

    operations = {
        "quantization_5bit":
            s07.quantization_5bit,

        "quantization_4bit":
            s07.quantization_4bit,

        "quantization_3bit":
            s07.quantization_3bit,

        "quantization_2bit":
            s07.quantization_2bit
    }

    if operation not in operations:

        raise HTTPException(
            400, "Invalid quantization operation"
        )

    # Execute instructor's quantization function

    result = operations[operation](image)

    # Convert integer array to uint8 for OpenCV

    result = result.astype(np.uint8)

    # Convert RGB to BGR before PNG encoding

    result = cv2.cvtColor(
        result, cv2.COLOR_RGB2BGR
    )

    return image_response(result)


# ==========================================
# SESSION 07 - STUDENT LAB TASK
# ==========================================

@app.get("/quantization-task")
def quantization_task():

    original, task_2bit, task_1bit = (
        s07.student_task()
    )

    return {
        "original": original.tolist(),

        "quantization_2bit": {
            "bits": 2,
            "levels": 4,
            "result": task_2bit.tolist()
        },

        "quantization_1bit": {
            "bits": 1,
            "levels": 2,
            "result": task_1bit.tolist()
        }
    }


# ==========================================
# SESSION 09 - WAVELET TRANSFORM
# ==========================================

def process_session09(image, operation):

    operations = {
        "dwt_single":
            s09.single_level_dwt,

        "idwt_single":
            s09.single_level_reconstruction,

        "dwt_multi":
            s09.multi_level_dwt,

        "idwt_multi":
            s09.multi_level_reconstruction
    }

    if operation not in operations:

        raise HTTPException(
            400, "Invalid wavelet operation"
        )

    with plot_lock:

        try:

            fig = operations[operation](image)

            return plot_response(fig)

        finally:

            plt.close("all")


# ==========================================
# SESSION 09 - STUDENT TASK
# ==========================================

@app.get("/wavelet-task")
def wavelet_task():

    return [
        {
            "block": block.tolist(),
            "cA": round(float(cA[0, 0]), 4),
            "cH": round(float(cH[0, 0]), 4),
            "cV": round(float(cV[0, 0]), 4),
            "cD": round(float(cD[0, 0]), 4)
        }
        for block, cA, cH, cV, cD in s09.student_task()
    ]


# ==========================================
# MAIN IMAGE PROCESSING API
# ==========================================

@app.post("/process-image")
async def process_image(
    operation: str,
    file: UploadFile = File(...)
):

    suffix = os.path.splitext(
        file.filename or ""
    )[1].lower()

    image_bytes = await file.read()

    if not image_bytes:

        raise HTTPException(
            400, "Empty image"
        )

    image_path = None

    session05_operations = {
        "matplotlib_histogram",
        "manual_histogram",
        "grayscale_histogram",
        "color_histogram",
        "masked_histogram",
        "histogram_16_bins",
        "verify_total_pixels",
        "top_half_histogram"
    }

    session06_operations = {
        "cmy",
        "cmyk",
        "reconstruct_rgb"
    }

    session07_operations = {
        "quantization_5bit",
        "quantization_4bit",
        "quantization_3bit",
        "quantization_2bit",
        "compare_quantization"
    }

    session09_operations = {
        "dwt_single",
        "idwt_single",
        "dwt_multi",
        "idwt_multi"
    }

    try:

        with tempfile.NamedTemporaryFile(
            suffix=suffix,
            delete=False
        ) as temp_file:

            temp_file.write(image_bytes)
            image_path = temp_file.name


        # Session 05

        if operation in session05_operations:

            try:

                gray, img = s05.read_images(image_path)

            except ValueError:

                raise HTTPException(
                    400, "Cannot read image"
                )

            return process_session05(
                gray, img, operation
            )


        # Session 06

        if operation in session06_operations:

            try:

                img = s06.read_image(image_path)

            except ValueError:

                raise HTTPException(
                    400, "Cannot read image"
                )

            return process_session06(
                img, operation
            )


        # Session 07

        if operation in session07_operations:

            try:

                image = s07.read_image(image_path)

            except ValueError:

                raise HTTPException(
                    400, "Cannot read image"
                )

            return process_session07(
                image, operation
            )


        # Session 09

        if operation in session09_operations:

            try:

                image = s09.read_image(image_path)

            except ValueError:

                raise HTTPException(
                    400, "Cannot read image"
                )

            return process_session09(
                image, operation
            )


        # Session 04

        img = s04.read_image(image_path)

        if img is None:

            raise HTTPException(
                400, "Cannot read image"
            )

        return process_session04(
            img, operation
        )


    finally:

        if image_path and os.path.exists(image_path):

            os.remove(image_path)
