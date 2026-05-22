# MahaPredict.AI - Maharashtra Engineering College Predictor

MahaPredict.AI is a premium, feature-rich EdTech SaaS platform designed to assist MHT-CET and JEE Main aspirants in predicting eligible engineering colleges and branches across Maharashtra. It incorporates home university quotas, reservation categories, and multi-round historical cutoff analysis.

---

## 🚀 Key Features

1.  **AI Predictor Core**: Dynamic eligibility mapping based on CET/JEE percentiles, home university quotas, reservation slots, and gender filters.
2.  **College Comparison Hub**: Side-by-side spec grid comparison of up to 3 colleges, displaying tuition fees, rankings, packages, and ratings.
3.  **Cutoff Trends Visualizer**: Graphs showing Rounds 1–3 cutoff trends across multiple years (2023 and 2024).
4.  **AI counseling Chatbot**: Option form sequence generator, TFWS rules guide, and document e-scrutiny checklist advisor.
5.  **User dashboard**: Bookmarks saver, profile synchronizer, and CAP round steps milestone tracker.
6.  **Admin panel**: Analytical visitor charts, pending reviews moderation console, blog publication drafts, and CSV cutoff uploader.

---

## 🛠️ Technology Stack

*   **Frontend**: Next.js 16 (Turbopack bundler), React 19, Recharts vector plotting, Tailwind CSS, Lucide React icons.
*   **Backend**: Node.js, Express, TypeScript, JWT (JSON Web Tokens), Mongoose models (User, College, Cutoff, Review, Blog, Prediction).
*   **Database Fallback Engine**: Launching in **Offline Mock Mode** if no local MongoDB connection is found, serving all routes via pre-cached in-memory datasets.

---

## 🏃 Local Quick Start

### 1. Run the Express Backend
Open a terminal in the `/backend` directory:
```bash
npm install
npm run seed  # Seed default colleges and cutoffs
npm run dev   # Boots port 5000
```

### 2. Run the Next.js Frontend
Open a terminal in the `/frontend` directory:
```bash
npm install
npm run dev   # Boots port 3000
```
Visit [http://localhost:3000](http://localhost:3000) on your browser.

---

## 🔑 Test Accounts
*   **Student Profile**: `student@gmail.com` / `password123` (or register a new user)
*   **Administrator Profile**: `admin@gmail.com` / `password123`
