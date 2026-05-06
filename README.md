
# UniConnect 🎓

> **Alumni & Student Networking Platform — Exclusively for LPU**

UniConnect is a full-stack MERN application that uses NLP to intelligently connect LPU students and alumni based on CV-extracted skill similarities. Features a referral board, rich social profiles, and real-time connection notifications.

---

## 🚀 Features

| Feature | Description |
|---|---|
| 🔐 LPU-Only Auth | Only `@lpu.in` emails can register — enforced on both frontend and backend |
| 🤖 AI Skill Matching | Upload your PDF CV and get matched with students/alumni by cosine similarity of skills |
| 📬 Referral Board | Post and browse exclusive job/internship referrals from the LPU community |
| 👤 Rich Profiles | Bio, Branch, Year, LinkedIn, GitHub, Instagram, Twitter + CV upload |
| 🌐 Real-Time | Socket.io notifies you instantly when someone sends a connection request |
| 🤝 Connect | Send/accept/reject connection requests and build your network |

---

## 🛠 Tech Stack

```
Frontend:  React (Vite) · React Router v6 · Zustand · Axios · Socket.io-client
Backend:   Node.js · Express · MongoDB + Mongoose · JWT · Socket.io
NLP/CV:    pdf-parse · natural (TF-IDF) · compromise
Files:     Multer (PDF + image uploads)
```

---

## 📁 Project Structure

```
Capstone/
├── client/                 # React frontend (Vite)
│   └── src/
│       ├── pages/          # LandingPage, Dashboard, Matches, Referrals, Connections, Profile
│       ├── components/     # Navbar
│       ├── store/          # Zustand auth store
│       └── utils/          # Axios API instance
└── server/                 # Express backend
    └── src/
        ├── models/         # User, Referral, Connection (Mongoose)
        ├── controllers/    # auth, users, referrals, connections
        ├── routes/         # Express routers
        ├── middleware/     # JWT auth, Multer upload
        └── utils/          # nlpProcessor, matcher (cosine similarity)
```

---

## ⚡ Getting Started

### Prerequisites
- Node.js v18+
- MongoDB running locally (`mongodb://localhost:27017`)

### 1. Start the Backend

```bash
cd server
npm install
# Edit .env if needed (MONGO_URI, JWT_SECRET, PORT)
npm run dev
```

Server runs at: **http://localhost:5000**

### 2. Start the Frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 🔑 Environment Variables (`server/.env`)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/uniconnect
JWT_SECRET=your_secret_key_here
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

---

## 🧠 How NLP Matching Works

1. User uploads their CV (PDF)
2. `pdf-parse` extracts raw text
3. `natural` (TF-IDF + PorterStemmer) + custom skill dictionary identifies skills
4. Skills stored in `User.skills[]`
5. Cosine similarity computed between all users' skill vectors
6. Top matches returned sorted by `matchPercent`

---

## 📝 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register (LPU email only) |
| POST | `/api/auth/login` | Login + JWT |
| GET | `/api/users/matches` | NLP-matched users |
| POST | `/api/users/upload-cv` | Upload PDF + extract skills |
| GET | `/api/referrals` | Paginated referrals |
| POST | `/api/referrals` | Post a referral |
| POST | `/api/connections/request` | Send connection request |
| PUT | `/api/connections/:id/accept` | Accept connection |

---

*Built for LPU Capstone · 2024*