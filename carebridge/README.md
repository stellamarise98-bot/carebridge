# CareBridge – Phase 2 Starter Template
Django + DRF backend, React (Vite) + Bootstrap 5 frontend.

## 1. Backend (Terminal 1)
```
cd backend
python -m venv venv
venv\Scripts\activate          # Windows   (Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env         # Mac/Linux: cp .env.example .env  -> then edit SECRET_KEY
python manage.py makemigrations first_aid emergency_directory
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```
API: http://127.0.0.1:8000/api/guides/  |  Admin: http://127.0.0.1:8000/admin/

## 2. Frontend (Terminal 2)
```
cd frontend
npm install
npm run dev
```
Site: http://localhost:5173

## 3. Test it
1. Open /admin, add a Category, then a Guide with status "Published" (tick Featured), and a Contact with "Verified" ticked.
2. Refresh the site: "Featured guides" on Home, /first-aid and /emergency load from the API.

## Not built yet (honest status)
Auth, shop, M-Pesa, chatbot/RAG, SignConnect, analytics, other modules.
No medical content is included: add only content reviewed by qualified professionals.
Emergency numbers are NOT pre-filled: add only verified numbers.
