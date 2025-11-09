
import base64
import cv2
import numpy as np
from flask import Flask, request, jsonify

# Initialize Flask app
app = Flask(__name__)

# Load the Haar cascade for face detection
face_cascade = cv2.CascadeClassifier('haarcascade_frontalface_default.xml')

# Function to decode base64 image
def decode_image(image_string):
    nparr = np.fromstring(base64.b64decode(image_string), np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    return img

# Function to detect faces in an image
def detect_faces(image):
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, 1.3, 5)
    return faces, gray

@app.route('/verify', methods=['POST'])
def verify():
    data = request.get_json()
    reference_image_b64 = data.get('reference_image')
    new_image_b64 = data.get('new_image')

    if not reference_image_b64 or not new_image_b64:
        return jsonify({'error': 'Missing image data'}), 400

    # Decode images
    reference_image = decode_image(reference_image_b64)
    new_image = decode_image(new_image_b64)

    # Detect faces in both images
    ref_faces, ref_gray = detect_faces(reference_image)
    new_faces, new_gray = detect_faces(new_image)

    if len(ref_faces) == 0 or len(new_faces) == 0:
        return jsonify({'error': 'Could not detect a face in one or both images'}), 400

    # We'll use the first detected face
    (x_ref, y_ref, w_ref, h_ref) = ref_faces[0]
    (x_new, y_new, w_new, h_new) = new_faces[0]

    # Create LBPH face recognizer
    recognizer = cv2.face.LBPHFaceRecognizer_create()

    # Train the recognizer with the reference face
    recognizer.train([ref_gray[y_ref:y_ref+h_ref, x_ref:x_ref+w_ref]], np.array([0]))

    # Predict the new face
    label, confidence = recognizer.predict(new_gray[y_new:y_new+h_new, x_new:x_new+w_new])

    # We can set a threshold for confidence. Lower confidence is better.
    # This threshold might need tuning.
    match = confidence < 100

    return jsonify({
        'match': bool(match),
        'confidence': confidence
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
