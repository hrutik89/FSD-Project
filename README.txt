SMARTATTEND RURAL — FINAL CONSOLIDATED UPGRADE

This package contains a reorganized full project:
- frontend/: React + Vite application
- backend/: Express + MongoDB API

See FINAL_UPGRADE_NOTES.txt for the full change summary and verification limitations.

SETUP
1. Backend: cd backend, copy .env.example to .env, fill in MongoDB/JWT/admin values, then npm install and npm start.
2. Frontend: cd frontend, npm install and npm run dev.
3. Frontend API URL defaults to http://localhost:5000/api; override using frontend/.env with VITE_API_URL.

Never share or commit backend/.env or real credentials.
