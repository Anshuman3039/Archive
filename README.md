# Archive — Personal Editorial Journal

> *A personal archive. An open mind. A lifelong curiosity.*

## About This Project

**Archive** is a personal, distraction-free editorial publishing platform created by **Anshuman Behera**. Built around a calm, museum-inspired reading aesthetic, it separates the **public reading experience** from a **private writing and publishing studio**:

- **Read-Only Reader Frontend (`frontend/`)**: Built with React, Vite, Tailwind CSS v4, and Framer Motion. Visitors can read published essays, explore categories and topic tags, follow multi-part series, bookmark articles for later, customize their reading theme and font size, and export clean PDFs.
- **Private Django Writing Studio (`backend/`)**: Login-protected editorial workspace (`/studio/` and `/admin/`) powered by Django and Django REST Framework. Write in Markdown with a live side-by-side preview, upload images, insert tables and footnotes, schedule future publications, and curate the homepage **Hero Spotlight** and **Featured Articles** list.

---

## Key Features

### Reader Experience (`frontend/`)
- **Homepage Curation**: Horizontal **Featured Spotlight** hero, curated **Featured Articles** list, and **Recent Publications** grid.
- **Markdown & Rich Media**: Full Markdown rendering including headings, pull quotes, tables, footnotes (`[^1]`) with a **Notes & References** section, and inline images with captions and credits.
- **Reader Controls**:
  - **Reading Themes**: Switch between **Ivory**, **Sepia**, and **Night** modes.
  - **Typography Controls**: Adjust reading size (`A-`, `A`, `A+`).
  - **Reading Progress Bar & Table of Contents**: Live scroll progress indicator and auto-generated jump links for multi-section essays.
- **Discovery & Saving**:
  - Shareable URL filters (`/articles?category=...&tag=...&q=...`)
  - Multi-part **Series** navigation (**← Previous Part** / **Next Part →**)
  - Browser-persisted **Saved** reading list (`/saved`)
  - One-click **Share** link, **Cite** formatter, and **Print / Save PDF** with branded masthead and copyright footer.

### Editorial Studio (`backend/`)
- **Markdown Toolbar & Live Preview**: Quick formatting for `H2`, `H3`, `Bold`, `Italic`, `Quote`, `List`, `Link`, `+ Image` (with caption & credit), `Table` builder, `Footnote`, and `Divider`.
- **Direct Image Uploads**: Upload local images via `Pillow` to `/media/uploads/` for both cover images and inline article figures.
- **Drafts, Scheduling & Stats**: Save drafts, schedule future `published_at` dates, and track Published / Drafts / Scheduled counts and total words in `/studio/`.
- **Auto-Save & Shortcuts**: `Ctrl/Cmd+B`, `Ctrl/Cmd+I`, `Ctrl/Cmd+S` shortcuts and automatic browser draft recovery.
- **Read-Only Public API**: `/api/articles/` exposes only published (non-future) articles to the frontend.

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Framer Motion, React Router (hosted on **Vercel**)
- **Backend**: Python, Django, Django REST Framework, WhiteNoise, Gunicorn (hosted on **Render**)
- **Database**: PostgreSQL on **Neon** (SQLite fallback for local development)

---

## Local Development

### 1. Create Your Owner Account (First Time Only)

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py createsuperuser
```

### 2. Start the Django Backend (Port 8000)

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py runserver 8000
```

Open `http://127.0.0.1:8000/studio/` to log in, write, and publish articles.

### 3. Start the React Reader Frontend (Port 5173)

```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173` to read your published articles.

---

## Production Deployment (Neon + Render + Vercel)

1. **Neon (Database)**: Create a PostgreSQL project on [Neon](https://neon.tech) and copy the `DATABASE_URL`.
2. **Render (Backend)**:
   - Root Directory: `backend`
   - Build Command: `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate`
   - Start Command: `python manage.py migrate --noinput && (python manage.py createsuperuser --noinput || true) && gunicorn config.wsgi:application`
   - Environment Variables: `DATABASE_URL`, `DJANGO_DEBUG=False`, `DJANGO_SECRET_KEY`, `DJANGO_CORS_ORIGINS`, `DJANGO_SUPERUSER_USERNAME`, `DJANGO_SUPERUSER_EMAIL`, `DJANGO_SUPERUSER_PASSWORD`
3. **Vercel (Frontend)**:
   - Root Directory: `frontend`
   - Environment Variable: `VITE_API_URL=https://your-backend.onrender.com`
