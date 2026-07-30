# Haru Sagara Companion AI

Welcome to the **Haru Sagara Companion AI**, a custom, offline-capable local web application built specifically for chatting with **Haru Sagara** from *Tokyo Debunker*!

---

## About This Project

If you play *Tokyo Debunker*, you already know that **Haru Sagara**, the upbeat, animal-loving ghoul captain of Jabberwock House at Darkwick Academy is absolute husband material! 💖 

However, because the *Tokyo Debunker* fandom is still small, it's almost impossible to find interactive fan apps, dedicated websites, or chatbot companion tools for him. 

This project was built to solve that! It brings Haru to life right on your local machine using **your own private local LLM**, featuring:
- **Authentic Persona & Tone:** Speak with Haru powered by local AI tuned specifically for his casual, warm speech patterns, kaomoji habits, and Jabberwock House lore.
- **Swipeable Card Gallery:** Browse through collectible cards and records of Haru's fieldwork and academy life.
- **Jabberwock House Ledger:** A dynamic budget widget that updates automatically whenever you send Haru money or talk about house expenses in chat.
- **Background Music Player:** Chill to background music while you hang out with Haru.
- **100% Offline & Private:** Powered locally via GPT4All and MySQL — no corporate APIs, external telemetry, or monthly subscription fees.

---

## System Requirements & Prerequisites

Before setting up, make sure your system meets the following requirements:

### Hardware Requirements
- **RAM:** Minimum **8 GB RAM** (16 GB or higher recommended so your local model runs smoothly alongside your browser).
- **Storage:** ~3 GB to 5 GB of free disk space (for the local AI model).
- **CPU/GPU:** A modern multi-core CPU (or dedicated GPU) for faster AI response times.

### Required Software
1. **Node.js** (v18 or higher) — [Download Node.js](https://nodejs.org/)
2. **MySQL Database** (e.g. via [XAMPP](https://www.apachefriends.org/) or a standalone MySQL installation)
3. **GPT4All** — [Download GPT4All](https://nomic.ai/gpt4all) (Free & open-source local AI launcher)

---

## Quick Setup & User Guide

Follow these steps to get the app running on your machine:

### Step 1: Set Up GPT4All (Local AI Engine)
1. Open the **GPT4All** application.
2. Download a lightweight instruction model (recommended: **`Qwen2-1.5B-Instruct`**).
3. Go to **Settings ⚙️ -> Application**.
4. Check the box to **Enable Local API Server** (default port is `4891`).
5. Keep GPT4All running in the background.

---

### Step 2: Set Up MySQL Database
1. Open **XAMPP Control Panel** and start **MySQL** (and Apache if you use phpMyAdmin).
2. Open phpMyAdmin (or your preferred database manager) and create the database tables by executing the script in `backend/schema.sql`:
   ```bash
   mysql -u root -p < backend/schema.sql
   ```
   *This creates a `haru_companion` database with `chats` and `messages` tables.*

---

### Step 3: Install & Run the Backend

1. Open your terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Copy the example environment file and create your `.env`:
   ```bash
   cp .env.example .env
   ```
   *(Open `.env` and adjust your MySQL password or GPT4All port if needed).*
3. Install backend dependencies:
   ```bash
   npm install
   ```
4. Start the backend server:
   ```bash
   npm start
   ```
   *The backend will start on `http://localhost:3001`.*

---

### Step 4: Install & Run the Frontend

1. Open a **new terminal window/tab** and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the local URL displayed in your terminal (usually `http://localhost:5173`) in your web browser.

---

## 🎨 Customizing the App

- **Tune Haru's Personality:** Edit `backend/haruPersona.js` to tweak Haru's system prompt, dialogue habits, kaomoji usage, or lore boundaries.
- **Add Background Music:** Place your favorite `.mp3` or `.ogg` audio files into `frontend/public/audio/` and update the `TRACKS` array in `frontend/src/components/MusicPlayer.jsx`.
- **Add More Cards:** Drop image files into `frontend/public/cards/` and add corresponding entries in `frontend/src/components/CardGallery.jsx`.

---

## Acknowledgments & Disclaimer

- **Haru Sagara** and *Tokyo Debunker* are the property of their respective creators/developers.
- This is a non-commercial, fan-made project created with love for the *Tokyo Debunker* community!
