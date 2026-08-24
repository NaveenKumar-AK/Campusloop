# CampusLoop — Peer-to-Peer Campus Ecosystem

> **Version 0.1 — Base Foundation Architecture**

CampusLoop is an open-source peer-to-peer campus ecosystem designed for university campuses. It unifies three major student services into a single seamless platform:

1. **Campus Assist** — On-demand physical errand assistance (canteen purchases, printout pickups, parcel delivery).
2. **Resource Sharing** — Peer-to-peer lending, borrowing, and donation of textbooks, lab tools, calculators & electronics.
3. **NoteShare + Discussion Forum** — Academic note sharing, question paper archives, and course-based peer discussions.

---

## 🚀 Purpose of Version 0.1 Foundation

This repository provides the **common base foundation** for all three future modules. It enables a **3-developer team** to clone the repository and build their respective modules independently without refactoring authentication, database models, or core UI design.

### Architecture Principle: ONE Unified Application

```
                       ┌─────────────────────────┐
                       │   React Frontend (SPA)  │
                       └────────────┬────────────┘
                                    │ Axios / REST API
                       ┌────────────▼────────────┐
                       │   Express.js Backend    │
                       └────────────┬────────────┘
                                    │ Mongoose ODM
                       ┌────────────▼────────────┐
                       │  MongoDB Atlas Database │
                       └─────────────────────────┘
                                    │
       ┌────────────────────────────┼────────────────────────────┐
       │                            │                            │
┌──────▼──────┐             ┌───────▼───────┐            ┌───────▼───────┐
│ Campus      │             │ Resource      │            │ NoteShare +   │
│ Assist      │             │ Sharing       │            │ Discussion    │
│ (Dev 1)     │             │ (Dev 2)       │            │ (Dev 3)       │
└─────────────┘             └───────────────┘            └───────────────┘
```

---

## 🛠️ Technology Stack

- **Frontend**: React.js (JavaScript), React Router v6, Axios, Lucide Icons, Vanilla CSS Design System.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB Atlas (Cloud Database), Mongoose ODM.
- **Authentication**: JSON Web Tokens (JWT), bcryptjs for password hashing.
- **Development Tooling**: Concurrently, Vite, Dotenv.

---

## 📁 Repository Structure

```
CampusLoop/
├── package.json               # Monorepo root scripts (concurrently dev launcher)
├── .gitignore                 # Git ignore rules for node_modules, .env, dist
├── LICENSE                    # MIT License
├── README.md                  # System & team contribution documentation
│
├── server/                    # Node.js + Express.js API Backend
│   ├── package.json
│   ├── .env.example           # Environment template (SAFE to commit)
│   ├── .env                   # Environment secrets (DO NOT COMMIT)
│   ├── server.js              # Express entry point & middleware registration
│   ├── config/
│   │   └── db.js              # MongoDB Atlas connection handler with logs
│   ├── models/
│   │   ├── User.js            # User Schema (Name, Email, Dept, Year, Role, Credits)
│   │   └── modules/           # Directory for future Mongoose models
│   ├── middleware/
│   │   ├── authMiddleware.js  # JWT token verification
│   │   ├── roleMiddleware.js  # Role-based protection (Student / Admin)
│   │   └── errorMiddleware.js # Express error handler
│   ├── controllers/
│   │   ├── authController.js  # Register, Login, GetMe
│   │   └── userController.js  # Profile & Contribution Credit management
│   ├── routes/
│   │   ├── authRoutes.js      # /api/auth routes
│   │   ├── userRoutes.js      # /api/users routes
│   │   └── modules/           # Module router namespaces
│   │       ├── assistRoutes.js   # /api/assist (Developer 1)
│   │       ├── resourceRoutes.js # /api/resources (Developer 2)
│   │       └── notesRoutes.js    # /api/notes (Developer 3)
│   └── utils/
│       └── generateToken.js   # JWT token generator
│
└── client/                    # React SPA Frontend (Vite)
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx            # React Router definitions & protected routes
        ├── index.css          # Design system, CSS tokens, glassmorphism
        ├── services/
        │   └── api.js         # Axios instance with JWT request interceptors
        ├── context/
        │   └── AuthContext.jsx # Global auth, user profile, credits state
        ├── components/
        │   ├── layout/        # Navbar, Footer
        │   └── common/        # ProtectedRoute, Alert, Badge, LoadingSpinner
        └── pages/
            ├── Login.jsx      # Authentication login form
            ├── Register.jsx   # Student registration with department & year
            ├── Dashboard.jsx  # Unified dashboard launching all 3 modules
            ├── Profile.jsx    # User profile & contribution credit stats
            └── modules/
                ├── CampusAssistPage.jsx   # Developer 1 workspace shell
                ├── ResourceSharingPage.jsx # Developer 2 workspace shell
                ├── NoteSharePage.jsx      # Developer 3 workspace shell
                └── NotFoundPage.jsx
```

---

## 🔐 Environment Setup & MongoDB Atlas Connection

### 1. Configure Server Environment Variables
Copy the template file inside `server/`:

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/campusloop?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d
```

> **Note on MongoDB Atlas Connection:**
> - Ensure your current IP address is whitelisted in MongoDB Atlas Network Access.
> - Replace `<username>` and `<password>` with your database user credentials.
> - If `MONGODB_URI` is not provided, the server attempts to fall back to local MongoDB (`mongodb://127.0.0.1:27017/campusloop`).

---

## ⚡ Quick Start / Installation

### 1. Install All Dependencies
From the root directory, run:

```bash
npm run install:all
```

This installs dependencies across the root, `server/`, and `client/` folders.

### 2. Run Concurrent Development Mode
From the root directory:

```bash
npm run dev
```

This starts:
- **Express Backend API** on `http://localhost:5000`
- **React Frontend (Vite)** on `http://localhost:3000`

---

## 👥 Team Development & Module Ownership

This architecture is designed for **3 developers working in parallel**:

| Developer | Assigned Module | Frontend Shell File | Backend Route Namespace | Dedicated Model Location |
| :--- | :--- | :--- | :--- | :--- |
| **Developer 1** | **Campus Assist** | `client/src/pages/modules/CampusAssistPage.jsx` | `server/routes/modules/assistRoutes.js` | `server/models/modules/AssistTask.js` |
| **Developer 2** | **Resource Sharing** | `client/src/pages/modules/ResourceSharingPage.jsx` | `server/routes/modules/resourceRoutes.js` | `server/models/modules/ResourceItem.js` |
| **Developer 3** | **NoteShare + Forum** | `client/src/pages/modules/NoteSharePage.jsx` | `server/routes/modules/notesRoutes.js` | `server/models/modules/NoteItem.js` |

### Key Developer Rules:
1. **Do NOT edit core auth logic** (`AuthContext.jsx`, `authController.js`, `User.js`) unless agreed by the team.
2. Build new backend endpoints inside your respective `server/routes/modules/<module>Routes.js` file.
3. Import `protect` from `../../middleware/authMiddleware` to secure your module endpoints with JWT auth.
4. Access `req.user` inside your controllers to inspect the current student's ID, department, year, and `contributionCredits`.

---

## 🪙 Contribution Credit System Foundation

New registered students automatically receive **100 Contribution Credits**.

- **Campus Assist**: Earn credits by fulfilling errands for peers; spend credits when requesting physical help.
- **Resource Sharing**: Earn credits by lending books and lab tools; spend credits to borrow items.
- **NoteShare**: Free academic access (0 credit cost).

The user's credit balance is stored in the `User` schema (`user.contributionCredits`) and available globally in the React frontend via `useAuth()`.

---

## 📜 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
