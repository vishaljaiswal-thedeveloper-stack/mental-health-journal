# 🌱 Mental Health Journal

A full-stack private mental health journaling app with AI-powered insights.

## Features
- 🔐 JWT Authentication — secure login & register
- 🧠 NLP Sentiment Analysis — auto-detects mood from text
- ⚡ Anxiety Trigger Detection — identifies stress patterns
- 📊 Mood Analytics — 30-day happiness charts
- 🤖 AI Smart Goals — personalized recovery recommendations
- 🔒 AES Encryption — journal content encrypted in database
- 📄 Therapist PDF Export — clinical-style report

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, Recharts
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Auth:** JWT + bcryptjs
- **Encryption:** crypto-js

## Setup

### Backend
cd server
npm install
# Create .env with MONGO_URI, PORT, JWT_SECRET, ENCRYPTION_KEY
npm run dev

### Frontend
cd client
npm install
npm run dev

## Environment Variables
Create `server/.env`:
MONGO_URI=mongodb://localhost:27017/mentaljournal
PORT=5000
JWT_SECRET=your_secret_key
ENCRYPTION_KEY=your_32_char_encryption_key
