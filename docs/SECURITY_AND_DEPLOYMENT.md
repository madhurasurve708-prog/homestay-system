# 9. Security and Deployment Guide – Sunshine HMS

This guide documents the security protocols and deployment practices necessary to run Sunshine HMS safely in a real hotel environment.

---

## Part 1: Security Fundamentals for Software Engineers

### 1. Environment Variables & Secret Management
Never store database passwords, secret JWT keys, or API tokens directly inside your code files.
- If you push a secret to a public GitHub repository, automated bots scan and steal it within seconds.
- Instead, store secrets in a `.env` file that lives only on your computer or the production server.

#### Example `.env` file:
```bash
DATABASE_URL=postgresql://sunshine_user:StrongPassword987!@localhost:5432/sunshine_hms
JWT_SECRET_KEY=9f8234ab8e390c21345d8a9e01f
ALLOWED_ORIGINS=http://localhost:5173,https://sunshinehomestay.com
```

#### How `.gitignore` Protects You:
The `.gitignore` file tells Git to ignore sensitive files:
```
# .gitignore
.env
node_modules/
dist/
venv/
```
Always commit an unpopulated `.env.example` file instead, so other developers know which variables are required without revealing actual credentials:
```bash
# .env.example
DATABASE_URL=
JWT_SECRET_KEY=
ALLOWED_ORIGINS=
```

---

### 2. Password Hashing (Why We Never Store Plain Text)
If a hacker gains access to the database, they must not be able to read staff passwords.
- **Wrong**: Storing `"password123"` directly in the `users` table.
- **Correct**: Passing `"password123"` through a one-way mathematical function called **bcrypt** or **Argon2**:
  ```python
  from passlib.context import CryptContext
  pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

  # Generating a secure hash:
  hashed = pwd_context.hash("password123")
  # Result: $2b$12$e8k...9h28F (Impossible to reverse engineer)

  # Verifying at login:
  is_valid = pwd_context.verify("password123", hashed) # Returns True
  ```

---

### 3. Preventing SQL Injection & Cross-Site Scripting (XSS)
- **SQL Injection**: When an attacker types SQL commands into a form input (e.g. `' OR '1'='1`) to manipulate database queries.
  * *Defense*: We use **SQLAlchemy ORM** and **Pydantic**. SQLAlchemy uses parameterized queries, which treat all user inputs strictly as plain data, rendering SQL injection impossible.
- **XSS (Cross-Site Scripting)**: When an attacker injects malicious JavaScript into a guest name field to steal session cookies.
  * *Defense*: **React automatically escapes all strings** rendered in JSX (`<div>{guest.fullName}</div>`), stripping out executable `<script>` tags automatically.

---

### 4. CORS (Cross-Origin Resource Sharing)
By default, web browsers block a frontend running on `http://localhost:5173` from making requests to an API running on `http://localhost:8000` for security reasons.
In FastAPI, we explicitly configure trusted origins:
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://sunshinehomestay.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Part 2: Deployment Workflows

```mermaid
flowchart TD
    subgraph Local["Local Development"]
        Code["Code on Laptop"] --> Test["TypeScript Check (tsc -b)"]
        Test --> GitCommit["Git Commit & Push"]
    end

    subgraph GitHub["GitHub Cloud"]
        GitCommit --> Action["GitHub Actions Workflow (.github/workflows/deploy.yml)"]
        Action --> Build["npm run build"]
    end

    subgraph Production["Production Hosting"]
        Build --> Pages["Deploy to GitHub Pages (Static Frontend)"]
        Build -.-> BackendDeploy["Deploy FastAPI to Cloud (Docker / Render / VPS)"]
    end
```

### 1. Frontend Deployment (GitHub Pages)
Sunshine HMS currently uses **GitHub Actions** (`.github/workflows/deploy.yml`):
1. Whenever code is pushed to the `main` branch, an Ubuntu server spins up on GitHub.
2. It installs Node.js, runs `npm install`, and executes `npm run build`.
3. It uploads the generated `dist/` folder directly to GitHub Pages.

### 2. Backend Deployment (Phase 2 Preview)
When the FastAPI backend is ready:
1. We package the Python app into a lightweight **Docker container**.
2. We deploy the container to a cloud host (such as Render, DigitalOcean, or an AWS EC2 instance).
3. We connect the FastAPI app to a managed **PostgreSQL database** (with automatic daily backups).
4. We enforce **HTTPS / SSL certificates** (via Let's Encrypt) to encrypt all guest data in transit.
