# Archive — Personal Editorial Journal

A personal publishing setup built with the `India-80th-Independence-main` editorial template and a Django backend:
- **Frontend (`frontend/`)**: Public, **read-only** React + Vite site for reading published articles.
- **Backend (`backend/`)**: Private Django **Editorial Studio** (`/studio/` and `/admin/`) where you log in to write, preview, upload images, manage series/tags, schedule posts, and publish articles.

## Running Locally (Development)

### 1. Create Your Owner Account (First Time Only)

```powershell
cd article/backend
.\.venv\Scripts\python.exe manage.py createsuperuser
```

### 2. Start the Django Backend (Port 8000)

```powershell
cd article/backend
.\.venv\Scripts\python.exe manage.py runserver 8000
```

- Open `http://127.0.0.1:8000/studio/` to log in and write/publish articles.

### 3. Start the React Reader Frontend (Port 5173)

```powershell
cd article/frontend
npm run dev
```

Open `http://localhost:5173` to read your published articles.

---

## Deploying to Neon + Render + Vercel

### Step 1: Create PostgreSQL Database on Neon
1. Create a project on [Neon](https://neon.tech).
2. Copy the PostgreSQL connection string (`DATABASE_URL`).

### Step 2: Deploy Django Backend on Render
1. Create a new **Web Service** on [Render](https://render.com) connected to your GitHub repo.
2. Set **Root Directory** to `article/backend`.
3. Set **Build Command** to `./build.sh`.
4. Set **Start Command** to `gunicorn config.wsgi:application`.
5. Add these **Environment Variables** in Render:
   - `DATABASE_URL` = your Neon connection string
   - `DJANGO_DEBUG` = `False`
   - `DJANGO_SECRET_KEY` = a strong random string
   - `DJANGO_CORS_ORIGINS` = `https://your-app.vercel.app`
6. Once deployed, open Render's **Shell** tab and create your owner account:
   ```bash
   python manage.py createsuperuser
   ```
   *(Note: On Render's free tier, local `/media/uploads/` files reset on redeploy; external image URLs or template `/images/...` presets always persist.)*

### Step 3: Deploy React Frontend on Vercel
1. Import your GitHub repo on [Vercel](https://vercel.com).
2. Set **Root Directory** to `article/frontend`.
3. Add **Environment Variable**:
   - `VITE_API_URL` = `https://your-backend.onrender.com` (no trailing slash)
4. Deploy. `vercel.json` is already configured for React Router SPA routes.
