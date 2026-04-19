# 🔹 imports
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from PIL import Image
import pytesseract
import pickle
from google import genai

# 🔥 CONFIGURE GEMINI
client = genai.Client(api_key="AIzaSyCzPSiGzAXXN2cT1aE8NI2cwpoRzJw8JH0")

# 🔹 app
app = FastAPI()

# 🔹 tesseract
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

# 🔹 CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 🔹 load ML
try:
    model = pickle.load(open("model.pkl", "rb"))
    vectorizer = pickle.load(open("vectorizer.pkl", "rb"))
except:
    model = None
    vectorizer = None

# 🔹 request models
class NewsRequest(BaseModel):
    text: str = ""

class URLRequest(BaseModel):
    url: str = ""

# 🔹 ML fallback
def model_predict(text):
    if model and vectorizer:
        vec = vectorizer.transform([text])
        pred = model.predict(vec)[0]
        proba = model.predict_proba(vec)[0]
        confidence = max(proba)
        label = "Real" if pred == 1 else "Fake"
    else:
        label = "Fake" if "breaking" in text.lower() else "Real"
        confidence = 0.6

    return label, confidence

# 🔥 AI (SAFE)
def ai_fact_check(text):
    try:
        response = client.models.generate_content(
            model="gemini-1.5-flash",
            contents=f"Classify as Real, Fake or Invalid with reason:\n{text}",
        )
        return response.text.strip()
    except:
        return "AI unavailable, using intelligent detection."

# 🔥 RULE-BASED FAKE DETECTION
def rule_based_detection(text):
    text = text.lower()

    fake_patterns = [
        "cures cancer", "100% cure", "miracle cure", "guaranteed cure",
        "instant cure", "secret formula", "no side effects",
        "scientists hate this", "one simple trick",
        "earn money fast", "double your money"
    ]

    return any(pattern in text for pattern in fake_patterns)

# 🔥 MEANINGFUL TEXT CHECK (NEW 🔥)
def is_meaningful_text(text):
    words = text.split()

    if len(words) < 3:
        return False

    nonsense_patterns = ["asdf", "qwerty", "zxcv", "abc", "xyz"]

    if any(p in text.lower() for p in nonsense_patterns):
        return False

    unique_words = set(words)
    if len(unique_words) < len(words) / 2:
        return False

    return True

# 🔹 TEXT API (FINAL 🔥)
@app.post("/predict")
def predict_news(data: NewsRequest):
    text = data.text.strip()

    # 🚨 meaningful check
    if not is_meaningful_text(text):
        return {
            "prediction": "Invalid",
            "confidence": 0,
            "ai_reason": "Input not meaningful or unclear"
        }

    # 🔥 rule detection
    if rule_based_detection(text):
        return {
            "prediction": "Fake",
            "confidence": 0.95,
            "ai_reason": "Detected misleading or scam pattern"
        }

    # 🔥 AI
    ai_reason = ai_fact_check(text)

    # 🔹 ML fallback
    ml_label, confidence = model_predict(text)

    return {
        "prediction": ml_label,
        "confidence": float(confidence),
        "ai_reason": ai_reason
    }

# 🔹 URL API
@app.post("/predict-url")
def predict_url(data: URLRequest):
    url = data.url.lower().strip()

    flags = []

    if "amaz0n" in url or "flipkart-" in url:
        flags.append("Fake brand impersonation")

    if any(ext in url for ext in [".xyz", ".tk", ".top"]):
        flags.append("Suspicious domain")

    if not url.startswith("https"):
        flags.append("Not secure connection")

    if any(word in url for word in ["free", "offer", "win", "sale"]):
        flags.append("Scam keywords")

    if flags:
        return {
            "prediction": "Fake",
            "confidence": 0.9,
            "flags": flags
        }

    return {
        "prediction": "Real",
        "confidence": 0.8,
        "flags": ["Safe"]
    }

# 🔹 IMAGE API
@app.post("/analyze-image")
async def analyze_image(file: UploadFile = File(...)):
    try:
        image = Image.open(file.file)
        text = pytesseract.image_to_string(image)

        if not text.strip():
            return {
                "prediction": "Invalid",
                "ai_reason": "No text found"
            }

        if not is_meaningful_text(text):
            return {
                "prediction": "Invalid",
                "ai_reason": "Image text not meaningful"
            }

        if rule_based_detection(text):
            return {
                "prediction": "Fake",
                "confidence": 0.95,
                "ai_reason": "Detected scam pattern from image"
            }

        ai_reason = ai_fact_check(text)

        ml_label, confidence = model_predict(text)

        return {
            "prediction": ml_label,
            "confidence": float(confidence),
            "ai_reason": ai_reason,
            "extracted_text": text[:200]
        }

    except Exception as e:
        return {"error": str(e)}

# 🔹 health
@app.get("/")
def home():
    return {"message": "AI Fake News Detector Running 🚀"}