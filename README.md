# Wrist Fracture App

Clinical portal for **Fattouma Bourguiba Hospital** — 3D wrist anatomy explorer, AI-assisted X-ray fracture detection (YOLO), and admin moderation.

## Stack

- **Backend:** Django REST + JWT (`backend/`)
- **Frontend:** React + Vite + Three.js (`frontend/`)

## Quick start

### Backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8000
```

Create an admin user:

```powershell
python manage.py shell
```

```python
from accounts.models import User
User.objects.create_superuser('admin', 'admin@hopital.tn', 'your-password', first_name='Admin', last_name='Lab', role='admin')
```

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Features

- Doctor accounts: analyze wrist X-rays, view reports, correct bounding boxes, history
- 3D anatomical explorer (French / English)
- Admin portal (`/admin`): monitor doctors, suspend accounts, global upload history, dataset overview

## Environment

Optional `backend/.env`:

```
SECRET_KEY=your-secret-key
DEBUG=True
```

YOLO weights: `backend/ml_models/yolo11l_hospital_final.pt`
