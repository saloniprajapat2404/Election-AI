# Election Mentor AI – Intelligent Civic Guidance System

## Overview
Election Mentor AI is a production-grade, AI-powered web platform designed to educate users about elections, guide them through real-world voting steps, simulate election scenarios, and track learning progress. It goes beyond a simple chatbot by offering a structured, interactive civic guidance experience.

## Features
- **Smart Chat Panel**: Context-aware AI assistant.
- **Learn Mode**: Step-by-step election explanations in a timeline format.
- **Guided Voting Mode**: Personalized steps based on user input.
- **Eligibility Mode**: Logic-based validation for voter eligibility.
- **Quiz Mode**: Interactive quizzes with scoring and feedback.
- **Simulation Mode**: Multi-step scenarios for election booth experiences.
- **Progress System**: Tracks user progress and modules completed.

## Tech Stack
- **Frontend**: HTML5, CSS3 (Vanilla, custom design system), JavaScript (Vanilla)
- **Backend**: Node.js, Express.js, Google Gemini AI API

## Setup Instructions

### Prerequisites
- Node.js (v18+ recommended)
- A Google Gemini API Key

### Installation

1. **Clone or Download the Repository**
   Navigate to the project root directory.

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```

3. **Environment Variables**
   Create a `.env` file in the `backend` directory (or use the one provided) and add your Gemini API key:
   ```env
   PORT=3000
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Start the Server**
   ```bash
   npm start
   ```
   The backend server will start on `http://localhost:3000`.

5. **Frontend Setup**
   The frontend is served directly by the backend Express server.
   Open your browser and navigate to `http://localhost:3000` to view the application.

## Deployment Steps (Google Cloud Run)

1. Ensure you have the [Google Cloud CLI](https://cloud.google.com/sdk/docs/install) installed and authenticated.
2. Initialize your GCP project and enable the necessary APIs (Cloud Run, Cloud Build).
3. Create a `Dockerfile` in the root of the project:
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY backend/package*.json ./backend/
   RUN cd backend && npm install --production
   COPY backend ./backend
   COPY frontend ./frontend
   EXPOSE 3000
   CMD ["node", "backend/server.js"]
   ```
4. Deploy using Google Cloud Run:
   ```bash
   gcloud run deploy election-mentor-ai \
     --source . \
     --port 3000 \
     --set-env-vars GEMINI_API_KEY="your_api_key" \
     --allow-unauthenticated \
     --region us-central1
   ```
