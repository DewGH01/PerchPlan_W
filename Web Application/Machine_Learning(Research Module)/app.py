import joblib
import pandas as pd
from flask import Flask, request, jsonify, render_template
import os

app = Flask(__name__)

MODEL_PATH = os.path.join('model', 'random_forest_house_price_model.joblib')

try:
    model = joblib.load(MODEL_PATH)
    print(f"Model loaded successfully from {MODEL_PATH}")
except FileNotFoundError:
    print(f"Error: Model file not found at {MODEL_PATH}. Please ensure the 'model' directory and the .joblib file exist.")
    exit() # Exit if the model cannot be loaded, as the app won't function

EXPECTED_FEATURES = ['Perches', 'Bedrooms', 'Location_Suburb', 'Location_Urban']

# This route is typically for serving a basic HTML page if this Flask app were standalone.
# In your current setup, your React app will be the main frontend.
# However, keeping it for local testing or if you ever want a simple Flask-served page.
@app.route('/')
def home():
    """
    Renders a placeholder HTML page. In this integrated setup,
    your React app will serve the main frontend.
    """
    return "<h1>House Price Prediction Service</h1><p>This is the Python ML backend. Access via Node.js backend.</p>"

@app.route('/predict', methods=['POST'])
def predict():
    """
    Handles prediction requests from the Node.js backend.
    Expects JSON input with 'perches', 'bedrooms', and 'location'.
    """
    try:
        data = request.get_json(force=True)

        # Extract input values
        perches = float(data['perches'])
        bedrooms = int(data['bedrooms'])
        location = data['location']

        # Create a DataFrame for prediction, ensuring correct column order and one-hot encoding
        input_data_df = pd.DataFrame(0, index=[0], columns=EXPECTED_FEATURES)

        # Populate numerical features
        input_data_df['Perches'] = perches
        input_data_df['Bedrooms'] = bedrooms

        # Handle one-hot encoding for 'Location' based on the corrected EXPECTED_FEATURES
        # 'Rural' is the "base" category (implicitly represented by all zeros in Location_X columns)
        if location == 'Suburb':
            input_data_df['Location_Suburb'] = 1
        elif location == 'Urban':
            input_data_df['Location_Urban'] = 1
        elif location == 'Rural':
            # If 'Rural' is selected, both 'Location_Suburb' and 'Location_Urban' should remain 0,
            # which is the default initialization.
            pass
        else:
            error_msg = f"Invalid location category '{location}'. Expected 'Suburb', 'Rural', or 'Urban'."
            print(f"Prediction Error: {error_msg}")
            return jsonify({'error': error_msg}), 400

        # Ensure the DataFrame has the exact columns and order expected by the model
        final_input_df = input_data_df[EXPECTED_FEATURES]

        # Make prediction
        prediction = model.predict(final_input_df)[0]

        # Return the prediction as JSON
        return jsonify({'predicted_price': round(prediction, 2)})

    except KeyError as e:
        error_msg = f"Missing data: {e}. Please provide 'perches', 'bedrooms', and 'location'."
        print(f"Prediction Error: {error_msg}")
        return jsonify({'error': error_msg}), 400
    except ValueError as e:
        error_msg = f"Invalid input type: {e}. 'Perches' should be a number, 'Bedrooms' an integer."
        print(f"Prediction Error: {error_msg}")
        return jsonify({'error': error_msg}), 400
    except Exception as e:
        error_msg = f"An unexpected internal server error occurred in ML service: {e}"
        print(f"Prediction Error: {error_msg}")
        return jsonify({'error': 'An internal server error occurred in ML service.'}), 500

if __name__ == '__main__':
    # Run the Flask app on port 5001
    app.run(debug=True, port=5001)
