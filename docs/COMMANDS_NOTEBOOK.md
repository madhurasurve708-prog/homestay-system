# 5. Commands Notebook – Sunshine HMS

This notebook contains the essential terminal commands you need as a software engineering student working on Sunshine HMS.

---

## 1. Frontend & Node.js Commands

### `npm install`
- **What it does**: Reads `package.json` and downloads all required libraries into the `node_modules/` folder.
- **Why we use it**: Run this whenever you clone the repository on a new computer or when someone adds a new dependency.
- **Where to run**: In the root project folder (`sunshine homestay/`).
- **Expected Output**:
  ```
  added 142 packages, and audited 143 packages in 3s
  found 0 vulnerabilities
  ```
- **Common Error**: `EACCES` or `EPERM` (Permission denied).
  * **Fix**: Ensure your terminal has administrator permissions, or check folder ownership.

---

### `npm run dev`
- **What it does**: Starts the local Vite development server.
- **Why we use it**: To preview and test your application live on your computer while you write code. Any changes you save will instantly update in the browser without a full reload.
- **Where to run**: In the root project folder.
- **Expected Output**:
  ```
    VITE v6.3.2  ready in 240 ms

    ➜  Local:   http://localhost:5173/
    ➜  Network: use --host to expose
    ➜  press h + enter to show help
  ```
- **How to stop it**: Press `Ctrl + C` in the terminal.
- **Common Error**: `Port 5173 is in use`.
  * **Fix**: Vite will automatically offer port 5174, or you can terminate the other running terminal.

---

### `npx tsc --noEmit`
- **What it does**: Runs the TypeScript compiler to check your entire codebase for type errors, missing properties, or syntax mistakes **without** generating output files (`--noEmit`).
- **Why we use it**: It is your quality gate. It verifies that all types are respected before committing code.
- **Where to run**: In the root project folder.
- **Expected Output**: If there are no errors, the command completes silently with exit code `0`.
- **Common Error**:
  ```
  src/pages/BillingPage.tsx:12:3 - error TS6133: 'Sparkles' is declared but its value is never read.
  ```
  * **Fix**: Remove the unused import or variable identified in the error message.

---

### `npm run build`
- **What it does**: Runs `tsc -b && vite build`. First verifies TypeScript types, then bundles, minifies, and optimizes your code into the `dist/` directory.
- **Why we use it**: Prepares the application for production deployment to a web server.
- **Expected Output**:
  ```
  vite v6.3.2 building for production...
  ✓ 1653 modules transformed.
  dist/index.html                   1.16 kB
  dist/assets/index-DPopejuZ.css   49.02 kB
  dist/assets/index-CuPfBotn.js   409.94 kB
  ✓ built in 3.31s
  ```
- **Common Error**: If TypeScript fails, the build halts immediately so broken code never reaches production.

---

### `npm run preview`
- **What it does**: Starts a local web server serving the compiled files from `dist/`.
- **Why we use it**: To test how the actual production build performs before deploying it to GitHub Pages or a live server.

---

## 2. Git & Version Control Commands

### `git status`
- **What it does**: Shows which files have been modified, created, or deleted since your last commit.
- **Why we use it**: Run this before committing to verify what changes you are about to save.

### `git add .`
- **What it does**: Stages all changed files in the current folder and subfolders so they are included in the next commit.
- **Alternative**: `git add src/pages/BillingPage.tsx` stages only that specific file.

### `git commit -m "Your clear message"`
- **What it does**: Takes a permanent snapshot of your staged changes in the local Git history with an explanatory message.
- **Good Example**: `git commit -m "Configure actual 9 rooms and 22-item Malvani menu"`
- **Bad Example**: `git commit -m "fix stuff"`

### `git push`
- **What it does**: Uploads your local commits to the remote GitHub repository.
- **Why we use it**: Backs up your code to the cloud and triggers the GitHub Actions deployment workflow.

### `git log --oneline`
- **What it does**: Displays a compact history of past commits with their commit hashes and descriptions.

---

## 3. Future Backend & Python Commands (Phase 2 Preview)

When you begin building the Python and FastAPI backend, you will use these terminal commands:

### Create a Python Virtual Environment
```bash
# On Windows:
python -m venv venv

# What it does: Creates an isolated sandbox for your Python libraries so they don't conflict with other projects on your computer.
```

### Activate the Virtual Environment
```bash
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1

# On macOS/Linux:
source venv/bin/activate

# What you see: Your terminal prompt will show (venv) at the beginning.
```

### Install Backend Dependencies
```bash
pip install fastapi uvicorn sqlalchemy psycopg2-binary alembic pydantic
```

### Run the FastAPI Development Server
```bash
uvicorn main:app --reload --port 8000

# What it does: Starts your Python REST API on port 8000. --reload restarts the server whenever you save a Python file.
```

### Database Migration Commands (Alembic)
```bash
# Initialize database migration tracking:
alembic init alembic

# Generate a migration script after changing SQLAlchemy models:
alembic revision --autogenerate -m "create_rooms_and_bookings_tables"

# Apply the migration to update the real PostgreSQL database:
alembic upgrade head
```
