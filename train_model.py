import pandas as pd
import joblib

from sklearn.datasets import load_iris
from sklearn.ensemble import RandomForestClassifier

# Load the Iris dataset
iris = load_iris()

# Separate input features and target
X = pd.DataFrame(
    iris.data,
    columns=iris.feature_names
)

y = iris.target

# Create the ML model
model = RandomForestClassifier(random_state=42)

# Train the model
model.fit(X, y)

# Save the trained model and metadata
joblib.dump(
    {
        "model": model,
        "target_names": iris.target_names.tolist(),
        "feature_names": iris.feature_names
    },
    "model.pkl"
)

print("Model trained and saved successfully!")