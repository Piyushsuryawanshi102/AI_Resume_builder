# 🚀 AI Resume Builder

A premium AI-powered resume builder built with the MERN stack. Create professional resumes with AI-assisted content generation, live preview, multiple templates, and PDF export.

## ✨ Features

- **AI-Powered Content** — Enhance bullet points, generate professional summaries, get skill suggestions using Google Gemini
- **Live Preview** — See your resume update in real-time as you type
- **3 Premium Templates** — Modern, Classic, and Minimal designs
- **PDF Export** — Download your resume as a polished PDF
- **User Authentication** — Secure JWT-based auth with encrypted passwords
- **Dashboard** — Manage multiple resumes from one place
- **Responsive Design** — Works beautifully on desktop, tablet, and mobile

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js (Vite), Vanilla CSS |
| Backend | Express.js, Node.js |
| Database | MongoDB (Mongoose) |
| AI | Google Gemini API |
| Auth | JWT + bcrypt |

## 📦 Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Google Gemini API Key ([Get one here](https://aistudio.google.com/apikey))

### Installation

1. **Clone and configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your MongoDB URI and Gemini API key
   ```

2. **Install backend dependencies:**
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies:**
   ```bash
   cd client
   npm install
   ```

4. **Run the app:**
   ```bash
   # Terminal 1 — Backend
   cd server
   npm run dev

   # Terminal 2 — Frontend
   cd client
   npm run dev
   ```

5. Open `http://localhost:5173` in your browser

## 📁 Project Structure

```
AI_resume/
├── client/          # React frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
├── server/          # Express backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── package.json
├── .env
└── README.md
```

## 🔑 API Endpoints

### Auth
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login user
- `GET /api/auth/me` — Get current user

### Resumes
- `POST /api/resumes` — Create resume
- `GET /api/resumes` — Get all user resumes
- `GET /api/resumes/:id` — Get single resume
- `PUT /api/resumes/:id` — Update resume
- `DELETE /api/resumes/:id` — Delete resume

### AI
- `POST /api/ai/enhance-bullet` — Enhance a bullet point
- `POST /api/ai/generate-summary` — Generate professional summary
- `POST /api/ai/suggest-skills` — Get skill suggestions

---

Built with ❤️ using the MERN Stack + Google Gemini AI
