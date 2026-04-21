from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import io
import joblib
import numpy as np
app = Flask(__name__)
CORS(app) # Enable CORS for frontend integration

# Setup PyTorch model
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VISION_MODEL_PATH = os.path.join(BASE_DIR, 'ml', 'model', 'vision_model.pth')
RF_MODEL_PATH = os.path.join(BASE_DIR, 'ml', 'model', 'model.pkl')
SCALER_PATH = os.path.join(BASE_DIR, 'ml', 'model', 'scaler.pkl')

vision_model = None
class_names = []
transform = None

rf_model = None
scaler = None

if os.path.exists(RF_MODEL_PATH) and os.path.exists(SCALER_PATH):
    print(f"Loading sensor model from {RF_MODEL_PATH}")
    rf_model = joblib.load(RF_MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)

if os.path.exists(VISION_MODEL_PATH):
    print(f"Loading vision model from {VISION_MODEL_PATH}")
    model_info = torch.load(VISION_MODEL_PATH, map_location=torch.device('cpu'), weights_only=False)
    class_names = model_info['class_names']
    num_classes = len(class_names)
    
    vision_model = models.mobilenet_v3_small(pretrained=False)
    in_features = vision_model.classifier[3].in_features
    vision_model.classifier[3] = nn.Linear(in_features, num_classes)
    vision_model.load_state_dict(model_info['state_dict'])
    vision_model.eval()
    
    transform = transforms.Compose([
        transforms.Resize(256),
        transforms.CenterCrop(224),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
    ])
else:
    print(f"Error: Vision model not found at:\n  {VISION_MODEL_PATH}")
    print("Please run ml/train_vision.py first from the project root.")

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        "message": "EcoSense Classify Vision Endpoint is running!",
        "endpoints": {
            "health": "/health (GET)",
            "classify": "/classify (POST)"
        }
    })

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "model_loaded": vision_model is not None})

@app.route('/classify', methods=['POST'])
def classify():
    try:
        if vision_model is None:
            return jsonify({"error": "Model not loaded on backend"}), 500

        if 'image' not in request.files:
            return jsonify({"error": "No image provided"}), 400
            
        file = request.files['image']
        image_bytes = file.read()
        image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
        tensor = transform(image).unsqueeze(0)
        # Check if sensor data was provided
        has_sensors = 'metalContent' in request.form
        
        with torch.no_grad():
            outputs = vision_model(tensor)
            probabilities = torch.nn.functional.softmax(outputs[0], dim=0)
            
        vision_probs = probabilities.tolist()
        
        rf_probs = None
        rf_classes = []
        if has_sensors and rf_model is not None and scaler is not None:
            metal = float(request.form.get('metalContent'))
            weight_val = float(request.form.get('weight'))
            tox = float(request.form.get('toxicityLevel'))
            temp = float(request.form.get('temperature'))
            # Match feature order: metal_content, weight, toxicity_level, temperature
            sensor_features = np.array([[metal, weight_val, tox, temp]])
            sensor_features_scaled = scaler.transform(sensor_features)
            rf_probs = rf_model.predict_proba(sensor_features_scaled)[0]
            rf_classes = rf_model.classes_

        # Merge results (Late Fusion)
        all_classes = set(class_names) | set(rf_classes)
        combined_scores = {c: 0.0 for c in all_classes}
        
        # Weights for fusion
        vision_weight = 0.6 if rf_probs is not None else 1.0
        sensor_weight = 0.4 if rf_probs is not None else 0.0
        
        for i, c in enumerate(class_names):
            combined_scores[c] += vision_probs[i] * vision_weight
            
        if rf_probs is not None:
            for i, c in enumerate(rf_classes):
                combined_scores[c] += rf_probs[i] * sensor_weight
                
        prediction = max(combined_scores, key=combined_scores.get)
        confidence = float(combined_scores[prediction] * 100)
        
        # Comprehensive static info mapping for all classes
        recycling_info = {
            "Battery": {
                "method": "Specialized battery recycling at certified hazardous waste facilities.",
                "details": "Contains heavy metals and corrosive electrolytes. Fire risk if damaged.",
                "hazard": "high",
                "tips": ["Never puncture", "Tape terminals", "Store in non-conductive containers"]
            },
            "Keyboard": {
                "method": "Plastic shredding and metal recovery.",
                "details": "Made primarily of ABS plastic with a small integrated circuit board.",
                "hazard": "low",
                "tips": ["Remove batteries if wireless", "Can often be donated if working"]
            },
            "Microwave": {
                "method": "Metal scrapping and specialized capacitor/transformer disposal.",
                "details": "Contains valuable metals but also hazardous capacitors that can hold deadly charges.",
                "hazard": "medium",
                "tips": ["Do not attempt to dismantle", "Heavy item: request specialized pickup"]
            },
            "Mobile": {
                "method": "High-value component recovery & battery separation.",
                "details": "Contains precious metals (gold, palladium) and lithium-ion battery.",
                "hazard": "medium",
                "tips": ["Perform factory reset", "Remove SIM/SD cards", "Do not crush"]
            },
            "Mouse": {
                "method": "Plastic recycling and minor circuit board recovery.",
                "details": "Mostly plastic and wire. Low hazard but takes hundreds of years to decompose.",
                "hazard": "low",
                "tips": ["Remove batteries if wireless", "Cut cord for separate wire recycling"]
            },
            "PCB": {
                "method": "Precious metal recovery through smelting and chemical extraction.",
                "details": "Contains gold, silver, copper but also lead solder. Professional dismantling required.",
                "hazard": "medium",
                "tips": ["Handle with gloves", "Don't burn", "Store in anti-static bags"]
            },
            "Player": {
                "method": "Mechanical dismantling, plastic/metal separation.",
                "details": "May contain lasers and small motors. Mixed plastic housing.",
                "hazard": "low",
                "tips": ["Remove discs before disposal", "Separate remote and batteries"]
            },
            "Printer": {
                "method": "Toner/ink removal, then heavy plastic/metal shredding.",
                "details": "Ink and toner can be toxic and messy. Large plastic volume.",
                "hazard": "medium",
                "tips": ["Remove ink/toner cartridges first", "Tape moving parts"]
            },
            "Television": {
                "method": "Glass separation, lead recovery, and circuit dismantling.",
                "details": "Older CRTs contain leaded glass; modern flatscreens contain mercury lamps or complex LCDs.",
                "hazard": "high",
                "tips": ["Do not break screen surface", "Requires specialized e-waste handlers"]
            },
            "Washing Machine": {
                "method": "White goods recycling (steel crushing and motor copper extraction).",
                "details": "Large appliance mostly consisting of steel, a motor, and some electronics.",
                "hazard": "low",
                "tips": ["Ensure unit is completely drained", "Can usually be picked up by scrap metal dealers"]
            },
            "Plastic": {
                "method": "Sort by resin type, shred, wash, and pelletize for reuse.",
                "details": "Electronic plastics often contain flame retardants. Must be processed separately.",
                "hazard": "low",
                "tips": ["Remove all electronic components first", "Check for recycling symbols", "Keep separate from food-grade plastics"]
            },
            "Metal Scrap": {
                "method": "Shredding, magnetic separation, and smelting.",
                "details": "High recycling value. Copper wiring, aluminum heatsinks, and steel frames are easily reclaimed.",
                "hazard": "low",
                "tips": ["Separate ferrous from non-ferrous metals", "Remove plastic coatings when possible", "Copper wiring has high scrap value"]
            },
            "Mixed Waste": {
                "method": "Manual sorting at material recovery facilities.",
                "details": "Mixed electronic waste requires careful dismantling. Multiple material types present.",
                "hazard": "medium",
                "tips": ["Disassemble into component materials when safe", "Identify and remove hazardous parts first", "Take to designated collection points"]
            }
        }
        
        info = recycling_info.get(prediction, {
            "method": "Manual sorting at material recovery facilities.",
            "details": "Mixed components requiring careful dismantling.",
            "hazard": "medium",
            "tips": ["Take to certified e-waste handler"]
        })
        
        return jsonify({
            "category": prediction,
            "confidence": round(confidence, 2),
            "recyclingMethod": info["method"],
            "hazardLevel": info["hazard"],
            "details": info["details"],
            "tips": info["tips"]
        })
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)
