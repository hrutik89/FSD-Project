SMARTATTEND RURAL — IMMEDIATE FIX PATCH

This patch is designed to overlay your existing project folder structure.

IMPORTANT: BACK UP YOUR CURRENT PROJECT FIRST. Do not replace the database or delete MongoDB data.

COPY FILES TO THESE LOCATIONS (overwrite existing files):

Backend:
- backend/controllers/teacherController.js
- backend/controllers/classController.js
- backend/controllers/studentController.js

Frontend:
- frontend/src/App.jsx
- frontend/src/components/PageErrorBoundary.jsx (new)
- frontend/src/pages/Teachers.jsx
- frontend/src/pages/Students.jsx
- frontend/src/pages/Classes.jsx

WHAT IT FIXES:
1. Teachers list now tolerates legacy teacher accounts with missing isActive/approved flags and merges the Admin User Management list as a fallback, so Krunal should no longer be silently omitted if his staff record is present.
2. Teachers (non-admin/non-headmaster) only receive classes assigned to their account from the Classes API.
3. Teachers only receive students from their assigned classes; a classId query cannot override the teacher scope.
4. Students.jsx imports getUser, fixing the confirmed white-screen ReferenceError.
5. Students page actions are restricted in the UI to Admin/Headmaster.
6. Classes page shows read-only text for Teachers.
7. App-level error boundary catches page rendering crashes and provides recovery controls instead of a full white screen.

INSTALL:
1. Stop both frontend and backend servers.
2. Back up the project folder.
3. Extract this ZIP and copy the listed files into matching folders, overwrite when asked.
4. Restart backend and frontend.
5. Test Admin: Teachers list, Classes list, Students page.
6. Test Krunal login: Classes should show only assigned classes; Students should show only assigned-class students.

LIMITATIONS:
- This patch cannot restore a class assignment that has actually been removed from MongoDB. It scopes existing assignment records safely. If Krunal's assignment is missing in the database, assign him again from Admin > Classes after verifying the class exists.
- Full build/live API/MongoDB testing was not possible in this environment. Backend syntax checks are included in the verification report.
