import cv2


# Read Image
def read_image(image_path):
    img = cv2.imread(image_path)
    return img


# Image Properties
def image_properties(img):
    print("img.shape:", img.shape)
    print("img[0][0]:", img[0][0])


# BGR Image
# OpenCV stores channels as B, G, R.
# Showing them as R, G, B swaps red and blue.
def bgr_image(img):
    bgr = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    return bgr


# Grayscale
def grayscale(img):
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    return gray


# Binary Threshold
def binary_threshold(gray):
    _, binary = cv2.threshold(
        gray, 127, 255, cv2.THRESH_BINARY
    )
    return binary


# Resize Image
def resize_image(img):
    resized = cv2.resize(img, (300, 300))
    return resized


# Rotate Image
def rotate_image(img):
    rotated = cv2.rotate(
        img, cv2.ROTATE_90_CLOCKWISE
    )
    return rotated


# Student Practice Tasks

# Task 1: Threshold 100
def binary_100(gray):
    _, binary = cv2.threshold(
        gray, 100, 255, cv2.THRESH_BINARY
    )
    return binary


# Task 2: Resize 150 x 150
def resize_150(img):
    resized = cv2.resize(img, (150, 150))
    return resized


# Task 3: Rotate 180 Degrees
def rotate_180(img):
    rotated = cv2.rotate(img, cv2.ROTATE_180)
    return rotated
