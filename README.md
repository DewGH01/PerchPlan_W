# PerchPlan.lk – Web & Mobile Application

This repository contains the **Web Application**, **Mobile Application**, and **ML Module** for PerchPlan.lk, a smart fisheries management platform. Follow the setup instructions carefully to configure and run the project after cloning the repository.

-----

## 📂 Project Structure

```
PerchPlan.lk/
├── 🌐 web/
│   ├── 🔧 backend/          # Node.js + Express API
│   ├── ⚛️ frontend/         # React.js Web App
│   └── 🧠 ml/               # Python ML Module
└── 📱 mobile/
    ├── 🔧 backend/          # Node.js + Express API
    └── 📲 frontend/         # React Native + Expo
```

-----

## 🚀 Quick Start Guide

### Prerequisites

Ensure you have the following installed on your system:

  * **Node.js** (v18.x or higher)
  * **Python** (v3.8 or higher)
  * **MySQL** (v8.0 or higher)
  * **Expo CLI** (`npm install -g expo-cli`)

-----

## 🌐 Web Application Setup

### 1\. Backend (Node.js + Express)

Navigate to the `web` directory and set up the backend.

```bash
cd web/backend
npm init -y
npm install express cors body-parser nodemon multer mysql2 dotenv
# Create the uploads directory for file storage
mkdir -p uploads
# Start the development server
npm start
```

### 2\. Frontend (React.js)

Open a **new terminal** and navigate to the `web/frontend` directory.

```bash
cd web/frontend
npm init -y
npm install react react-dom axios react-router-dom
# Start the development server
npm start
```

### 3\. ML Module (Python)

Open another terminal and set up the ML service in the `web/ml` directory.

```bash
cd web/ml
# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows, use: venv\Scripts\activate
# Install required libraries
pip install pandas numpy scikit-learn flask
# Run the ML service
python app.py
```

-----

## 📱 Mobile Application Setup

### 1\. Backend (Node.js + Express)

Navigate to the `mobile/backend` directory and install dependencies.

```bash
cd mobile/backend
npm init -y
npm install express cors body-parser nodemon multer mysql2 dotenv
# Create the uploads directory
mkdir -p uploads
# Start the development server
npm start
```

### 2\. Frontend (React Native + Expo)

Open a **new terminal**, navigate to `mobile/frontend`, and initialize the Expo project.

```bash
cd mobile/frontend
npx create-expo-app .
# Install front-end dependencies
npm install axios react-navigation @react-navigation/native @react-navigation/stack
# Start the Expo development server
npx expo start
```

To run the app, install the **Expo Go** app on your smartphone and scan the QR code displayed in the terminal.

-----

## ✅ Important Notes

  * **Database:** Ensure your MySQL server is running and properly configured with the correct credentials.
  * **File Uploads:** Both the web and mobile backends require a dedicated **`uploads` folder** to handle file storage.
  * **Multiple Processes:** The backend, frontend, and ML services must be run concurrently in separate terminals for the application to function correctly.
  * **Ports:** Verify that each service is running on a unique port to avoid conflicts.

-----

## 🎯 Project Summary

  * **Web Application:** Uses a **React.js** frontend and a **Node.js + Express** backend, integrating a **Python-based ML module**.
  * **Mobile Application:** Built with **React Native (Expo)**, connecting to its own dedicated **Node.js + Express** backend.
  * **Key Requirement:** The presence of an `uploads` folder in both backend services is crucial.
  * **Execution:** Run all three major components (web backend, web frontend, and ML module) and the two mobile components (mobile backend, mobile frontend) in separate terminal sessions.
