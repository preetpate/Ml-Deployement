from flask import Flask, request, jsonify
import pandas as pd
import joblib

# Initialize Flask application
app = Flask(__name__)

# Load the saved ML model
saved_data = joblib.load("model.pkl")

model = saved_data["model"]
target_names = saved_data["target_names"]
feature_names = saved_data["feature_names"]


# Home endpoint
@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "message": "ML Prediction API is running!"
    })


@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response


# Model metadata endpoint
@app.route("/metadata", methods=["GET"])
def metadata():
    importances = {}
    if hasattr(model, "feature_importances_"):
        importances = {
            feature: round(float(score) * 100, 1)
            for feature, score in zip(feature_names, model.feature_importances_)
        }

    return jsonify({
        "model_type": type(model).__name__,
        "feature_names": feature_names,
        "target_names": target_names,
        "feature_importances": importances,
    })


# Prediction endpoint
@app.route("/predict", methods=["POST", "OPTIONS"])
def predict():
    if request.method == "OPTIONS":
        return ("", 204)

    # Receive JSON input
    data = request.get_json()

    if not data:
        return jsonify({
            "error": "JSON input required"
        }), 400

    # Check for missing features
    missing = [
        feature for feature in feature_names
        if feature not in data
    ]

    if missing:
        return jsonify({
            "error": "Missing input features",
            "missing_features": missing
        }), 400

    try:

        # Convert JSON input into a DataFrame
        input_data = pd.DataFrame(
            [[float(data[feature]) for feature in feature_names]],
            columns=feature_names
        )

        # Generate prediction
        prediction = model.predict(input_data)[0]

        # Calculate prediction confidence
        probabilities = model.predict_proba(input_data)[0]

        class_probabilities = {
            name: round(float(prob) * 100, 2)
            for name, prob in zip(target_names, probabilities)
        }

        # Prepare response
        result = {
            "predicted_species": target_names[prediction],
            "confidence": round(
                float(max(probabilities)) * 100, 2
            ),
            "probabilities": class_probabilities,
        }

        return jsonify(result)

    except (TypeError, ValueError) as error:

        return jsonify({
            "error": str(error)
        }), 400


# Run the Flask application
if __name__ == "__main__":

    app.run(debug=True)
