# 🚀 MahaPredict.AI - GitHub & Vercel Deployment Guide

This guide provides step-by-step instructions to upload your project to a GitHub repository and host both the **Next.js Frontend** and the **Express Backend** on Vercel as a seamless monorepo deployment.

---

## 📁 Project Structure Overview
Your workspace contains:
*   `/frontend` (Next.js App)
*   `/backend` (Express & TypeScript API Server with `vercel.json` configured)

---

## 🛠️ Step 1: Upload Your Code to GitHub

Open a terminal in the root directory (`c:\Users\mayur\college predictor`) and run the following commands to initialize Git, commit the files, and push them to GitHub:

```bash
# 1. Initialize git (if not already done)
git init

# 2. Add all files to staging
git add .

# 3. Commit your changes
git commit -m "feat: configure dynamic environment variables and Vercel compatibility"

# 4. Rename the default branch to main
git branch -M main

# 5. Link your local repository to your GitHub repository
# (Replace the URL below with your actual GitHub repository URL)
git remote add origin https://github.com/your-username/your-repo-name.git

# 6. Push your code to GitHub
git push -u origin main
```

---

## 🚀 Step 2: Host the Express Backend on Vercel

Since the Express backend contains a custom [backend/vercel.json](file:///c:/Users/mayur/college%20predictor/backend/vercel.json) configuration, it can be deployed directly to Vercel as serverless functions.

1. Go to [Vercel](https://vercel.com) and sign in.
2. Click **Add New** > **Project**.
3. Import your GitHub repository.
4. Configure the **Backend Project**:
    *   **Project Name**: `mahapredict-backend` (or similar)
    *   **Framework Preset**: Select **Other** (since it is a custom Express API).
    *   **Root Directory**: Set this to **`backend`** (click Edit, select the `backend` folder, and save).
5. Open the **Environment Variables** section and add:
    *   `MONGODB_URI` = `your_mongodb_atlas_connection_string` (For production data storage. If omitted, the server runs in Offline Mock Mode).
    *   `JWT_SECRET` = `any_long_secure_random_string` (For secure JWT token signing).
6. Click **Deploy**.
7. Once successfully deployed, copy your **Backend Deployment URL** (e.g., `https://mahapredict-backend.vercel.app`).

---

## 💻 Step 3: Host the Next.js Frontend on Vercel

1. Go back to your Vercel Dashboard.
2. Click **Add New** > **Project**.
3. Import the **same GitHub repository** again to create a separate project.
4. Configure the **Frontend Project**:
    *   **Project Name**: `mahapredict-frontend` (or similar)
    *   **Framework Preset**: Select **Next.js**.
    *   **Root Directory**: Set this to **`frontend`** (click Edit, select the `frontend` folder, and save).
5. Open the **Environment Variables** section and add:
    *   **Key**: `NEXT_PUBLIC_API_URL`
    *   **Value**: `<your-backend-deployment-url>/api` (e.g., `https://mahapredict-backend.vercel.app/api`). Make sure to append `/api` at the end!
6. Click **Deploy**.

---

## ✅ Step 4: Verify and Run

Your Next.js Frontend will build and output a live web application URL (e.g., `https://mahapredict-frontend.vercel.app`). Open this URL in your browser:
1. Try logging in with the student test profile: `student@gmail.com` / `password123`.
2. The login will successfully authenticate through your deployed backend.
3. The "Recent Accounts" list will store your account locally on that device for single-click instant access next time!
