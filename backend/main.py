import os
import tempfile

import cv2
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

app = FastAPI(title="Multi Project API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "project": "Multi Project",
        "section": "04 - Digital Images",
        "status": "Backend is running"
    }


@app.post("/process-image")
async def process_image(
    operation: str,
    file: UploadFile = File(...)
):
    # Read uploaded image using the instructor's cv2.imread
    suffix = os.path.splitext(file.filename or "")[1].lower()

    if suffix not in [".jpg", ".jpeg", ".png", ".bmp"]:
        raise HTTPException(400, "Unsupported image format")

    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(400, "Empty image")

    image_path = None

    try:
        with tempfile.NamedTemporaryFile(
            suffix=suffix,
            delete=False
        ) as temp_file:
            temp_file.write(image_bytes)
            image_path = temp_file.name

        img = cv2.imread(image_path)

    finally:
        if image_path and os.path.exists(image_path):
            os.remove(image_path)

    if img is None:
        raise HTTPException(400, "Cannot read image")

    # Original image properties
    print("img.shape :", img.shape)
    print("img[0][0] :", img[0][0])

    # Instructor's grayscale conversion
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # Instructor's original operations
    if operation == "grayscale":
        result = gray

    elif operation == "binary":
        _, result = cv2.threshold(
            gray, 127, 255, cv2.THRESH_BINARY
        )

    elif operation == "resize":
        result = cv2.resize(img, (300, 300))

    elif operation == "rotate":
        result = cv2.rotate(
            img, cv2.ROTATE_90_CLOCKWISE
        )

    # Instructor's student practice tasks
    elif operation == "binary_100":
        _, result = cv2.threshold(
            gray, 100, 255, cv2.THRESH_BINARY
        )

    elif operation == "resize_150":
        result = cv2.resize(img, (150, 150))

    elif operation == "rotate_180":
        result = cv2.rotate(img, cv2.ROTATE_180)

    else:
        raise HTTPException(400, "Invalid operation")

    # Encode result for the web interface
    success, encoded_image = cv2.imencode(".png", result)

    if not success:
        raise HTTPException(500, "Image encoding failed")

    return Response(
        content=encoded_image.tobytes(),
        media_type="image/png"
    )