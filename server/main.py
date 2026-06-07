import uvicorn
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import librosa
import numpy as np
import tensorflow as tf
import os

app = FastAPI()
from fastapi.middleware.cors import CORSMiddleware
# Frontend naal connect karan layi (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. AI Model Load Karo (Pehla ton train kita hoyeya)
# Je file nahi hai, taan filhal demo layi logic likheya hai
MODEL_PATH = "emotion_model.h5"
if os.path.exists(MODEL_PATH):
    model = tf.keras.models.load_model(MODEL_PATH)
else:
    model = None
    print("Warning: Model file not found! Using dummy logic for now.")

def extract_mfcc(file_path):
    # Awaaz ton features kaddna
    audio, sr = librosa.load(file_path, res_type='kaiser_fast')
    mfccs = np.mean(librosa.feature.mfcc(y=audio, sr=sr, n_mfcc=40).T, axis=0)
    return mfccs

@app.post("/predict-emotion")
async def predict_emotion(file: UploadFile = File(...)):
    # 2. Audio File Save Karni
    temp_filename = "incoming_audio.wav"
    with open(temp_filename, "wb") as f:
        f.write(await file.read())

    try:
        # 3. Features Kaddne
        features = extract_mfcc(temp_filename)
        
        # 4. AI Prediction
        if model:
            # Model prediction logic
            features = features.reshape(1, 40, 1) # Model input shape match karna
            prediction = model.predict(features)
            classes = ['Angry', 'Happy', 'Neutral', 'Sad', 'Stress']
            mood_result = classes[np.argmax(prediction)]
        else:
            # Fake logic je model file nahi hai (sirf check karan layi)
            mood_result = "Happy (Simulated)"

        return {"mood": mood_result, "status": "success"}

    except Exception as e:
        return {"error": str(e), "status": "failed"}
    finally:
        # File delete karni taaki space na bhare
        if os.path.exists(temp_filename):
            os.remove(temp_filename)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)