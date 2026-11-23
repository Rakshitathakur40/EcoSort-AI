# 🌱 EcoSort AI
### Smart AI-Based Waste Classifier and Disposal Recommendation System

EcoSort AI is an AI-powered waste classification system that helps users identify different types of waste from images and provides disposal recommendations to encourage responsible waste management.

The system uses a deep learning model to classify waste images and provides an interactive dashboard for tracking waste classification activity.

## ✨ Features

- 📸 Image-based waste classification
- 🤖 AI-powered classification using MobileNetV2
- ♻️ Classification of 7 waste categories
- 💡 Disposal recommendations based on predicted waste category
- 📊 Dashboard with classification statistics
- 📝 Classification history
- 🔐 User authentication
- 🗑️ Waste disposal guidance
- 🖼️ Image upload and preview
- 🚫 Blur detection for uploaded images
- 🗄️ MySQL database integration

## 🗂️ Waste Categories

The model currently supports the following categories:

- Cardboard
- E-waste
- Glass
- Metal
- Organic
- Paper
- Plastic

## 🛠️ Tech Stack

### Frontend
- HTML5
- CSS3
- JavaScript
- Chart.js

### Backend
- Python
- FastAPI
- REST API

### AI / Machine Learning
- TensorFlow
- Keras
- MobileNetV2
- NumPy
- OpenCV
- Pillow

### Database
- MySQL

## 🏗️ Project Architecture

```text
EcoSort AI
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── backend/
│   ├── main.py
│   ├── routes/
│   ├── services/
│   ├── database/
│   ├── models/
│   ├── training/
│   └── requirements.txt
│
├── routes/
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd ECO
```

### 2. Set up the backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file inside the backend directory and configure the required database and application settings.

**Note:** Never upload `.env` files or passwords to GitHub.

### 5. Configure MySQL

Ensure MySQL is installed and running. Configure the database connection details in the backend environment settings.

### 6. Start the backend server

```bash
python -m uvicorn main:app --reload
```

The backend will run at:

http://127.0.0.1:8000

Interactive API documentation:

http://127.0.0.1:8000/docs

### 7. Run the frontend

Open `frontend/index.html` using a local development server.

## 🔌 API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/health` | GET | Check backend, database and model status |
| `/api/predict` | POST | Classify uploaded waste image |
| `/api/history` | GET | Retrieve classification history |
| `/api/stats` | GET | Retrieve dashboard statistics |
| `/api/centers` | GET | Waste collection center information |

Additional authentication endpoints are available through the authentication router.

## 🧠 Model

EcoSort AI uses **MobileNetV2**, a convolutional neural network architecture with transfer learning, for image classification.

The model processes uploaded images and predicts the most likely waste category among the seven supported classes.

Image preprocessing includes resizing images to 224 × 224 pixels and converting them into RGB format before prediction.

## 🔄 Workflow

1. User uploads a waste image.
2. The frontend sends the image to the FastAPI backend.
3. The backend validates the uploaded image.
4. Image quality checks are performed.
5. The trained AI model predicts the waste category.
6. A disposal recommendation is generated.
7. The classification result is stored in MySQL.
8. The dashboard updates history and statistics.

## 🚀 Future Enhancements

- Improved real-world classification accuracy
- Better detection of non-waste and unrelated images
- More robust blur and image quality detection
- Expanded waste categories
- Location-based recycling center recommendations
- Improved disposal recommendations
- Mobile-friendly experience
- Additional model evaluation and testing

## 👩‍💻 Project Contributors

**Shrashti Malviya**  
**Rakshita Thakur**

Project Guide: **Prof. Barkha Namdev**

## 📌 Project Status

This project is under active development. Additional features, improvements, testing, and documentation will be added progressively.

---

⭐ If you find this project interesting, feel free to explore it and provide feedback.
