# 4. Dependencies and Software Environment – Sunshine HMS

This document explains what software is required on your computer, what every dependency in `package.json` does, and how modern package management works.

---

## Part 1: Understanding Node.js and npm

### 1. What is Node.js?
JavaScript was originally created to run exclusively inside web browsers (like Chrome or Firefox). **Node.js** is an open-source runtime environment that lets you execute JavaScript outside the browser—directly on your operating system (Windows, Mac, or Linux).
In our project, Node.js powers development tools like Vite and the TypeScript compiler.

### 2. What is npm?
**npm** stands for **Node Package Manager**. It is the world's largest software registry. Developers write useful libraries (like icons, CSS frameworks, or math helpers) and publish them to npm so other developers don't have to reinvent the wheel. npm comes automatically installed with Node.js.

### 3. What is `package.json`?
The `package.json` file is the project's identity card and recipe book. It lists:
- The project name and version.
- Scripts you can run in your terminal (`dev`, `build`).
- Packages the project depends on.

### 4. What is `node_modules`?
When you run `npm install`, npm downloads all the packages listed in `package.json` and places them into a folder called `node_modules`.
- **Important**: This folder contains thousands of files and is very large (often 100MB+). It is **never** committed to Git (it is listed in `.gitignore`). Anyone who downloads your code can recreate `node_modules` by running `npm install`.

### 5. What does `package-lock.json` do?
While `package.json` might specify `"react": "^19.0.0"` (meaning version 19.0.0 or any compatible newer minor version), `package-lock.json` records the **exact** version (e.g. `19.0.4`) and an exact security hash. This ensures that every developer on the team gets the exact same code down to the last byte.

---

## Part 2: `package.json` Dependencies Breakdown

Here is every single dependency in our project, explained line-by-line:

```json
{
  "dependencies": {
    "lucide-react": "^0.511.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.1.4",
    "@types/react": "^19.0.10",
    "@types/react-dom": "^19.0.4",
    "@vitejs/plugin-react": "^4.4.1",
    "tailwindcss": "^4.1.4",
    "typescript": "~5.8.2",
    "vite": "^6.3.2"
  }
}
```

### Runtime Dependencies (`dependencies`)
These packages are bundled into the final application that runs in the user's browser.

| Package | Version | Purpose in Sunshine HMS | Why We Need It |
| :--- | :--- | :--- | :--- |
| **`react`** | `^19.0.0` | The core UI library. | Manages components, state, hooks (`useState`, `useEffect`), and renders the UI. |
| **`react-dom`** | `^19.0.0` | React's bridge to web browsers. | Mounts React components into the browser's DOM tree (`document.getElementById('root')`). |
| **`lucide-react`** | `^0.511.0` | SVG Icon collection. | Provides clean icons (beds, calendar, phone, printer, receipt, door key). |

### Development Dependencies (`devDependencies`)
These tools run only on your development computer to compile and check code. They are **not** sent to the client browser.

| Package | Version | Purpose in Sunshine HMS | Why We Need It |
| :--- | :--- | :--- | :--- |
| **`vite`** | `^6.3.2` | Development server and production bundler. | Serves the site locally on port 5173 with instant hot-reloading and builds the production bundle into `/dist`. |
| **`@vitejs/plugin-react`**| `^4.4.1` | React plugin for Vite. | Enables Vite to compile JSX/TSX syntax and provides Fast Refresh while coding. |
| **`typescript`** | `~5.8.2` | The TypeScript compiler (`tsc`). | Performs type checking to detect errors before runtime. |
| **`@types/react`** | `^19.0.10` | TypeScript definitions for React. | Teaches TypeScript what `useState`, `React.FC`, and React events are. |
| **`@types/react-dom`** | `^19.0.4` | TypeScript definitions for ReactDOM. | Teaches TypeScript what `createRoot()` is. |
| **`tailwindcss`** | `^4.1.4` | CSS utility engine. | Generates CSS styles based on class names used in components. |
| **`@tailwindcss/vite`** | `^4.1.4` | Tailwind integration for Vite. | Connects Tailwind v4 directly to the Vite build pipeline for fast styling. |

---

## Part 3: Package Management Commands

### How to Install a New Package
```bash
# To install a runtime package (needed by the user's browser):
npm install axios

# To install a development tool (only needed during coding/testing):
npm install -D @types/node
```

### How to Remove a Package
```bash
npm uninstall axios
```

### Difference Between `npm install` and `npm ci`
- **`npm install`**: Reads `package.json`, resolves dependency versions, and updates `package-lock.json` if necessary. Used when adding or updating packages.
- **`npm ci` (Clean Install)**: Deletes `node_modules` and strictly installs the exact versions frozen in `package-lock.json`. Used in automated deployment pipelines (like GitHub Actions) to guarantee repeatable builds.

### How to Check Installed Package Versions
```bash
npm list --depth=0
```

---

## Part 4: Development Environment Checklist

### A. Software Installed on Your Computer
1. **Node.js**: The JavaScript runtime. Run `node -v` in terminal to check version (recommended: v20 or higher).
2. **npm**: The package manager. Run `npm -v` to check version (recommended: v10 or higher).
3. **Git**: Distributed version control system. Run `git --version` to check.
4. **Code Editor**: Visual Studio Code (VS Code) or Antigravity IDE with extensions for TypeScript and Tailwind CSS.
5. **Modern Web Browser**: Google Chrome, Firefox, or Edge with Developer Tools (F12) for inspecting console logs and network requests.
6. **Python** *(Planned for Phase 2 Backend)*: Python 3.11+ for running the FastAPI backend. Run `python --version` to verify.

### B. Project Dependencies (Installed via `npm install`)
- React, ReactDOM, Lucide React, Tailwind CSS, TypeScript, Vite.

### C. External Services Used
- **Google Fonts CDN**: Delivers `Inter`, `Noto Sans Devanagari`, and `Playfair Display` font files directly to the browser.
- **GitHub Pages**: Hosts the compiled static production build (`dist/`).

### D. Tools Used Only During Development
- **Vite Dev Server**: Runs local development server on `http://localhost:5173`.
- **TypeScript Compiler (`tsc`)**: Runs static analysis with `npx tsc --noEmit`.
