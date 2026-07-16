# FinGuard AI — Intelligent Financial Platform

FinGuard AI is a complete, production-ready, AI-powered financial intelligence platform. It scans loan agreements for risk terms, calculates debt-to-income (DTI) metrics, and feeds contextual advice through simulated expert agent modules.

Designed with high visual hierarchy, dark mode by default, and interactive micro-animations.

---

## 🚀 Tech Stack

- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS (v4), Framer Motion, Recharts, Lucide Icons, Canvas Confetti
- **Authentication**: NextAuth.js (Credentials Provider + Demo Mode bypass)
- **Database**: SQLite database powered by `@libsql/client` (LibSQL JS-only client)
- **ORM**: Drizzle ORM (for schema management and query abstractions)

---

## 🛠️ Local Development Setup

### 1. Install Dependencies
Ensure you have Node.js 18+ installed on your system. Run:
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file in the root directory (one is already generated for you locally):
```env
NEXTAUTH_SECRET=finguardai-secret-key-12345-hackathon-2026
NEXTAUTH_URL=http://localhost:3000
```

### 3. Initialize SQLite Database
Apply Drizzle schema migrations to your local SQLite database using:
```bash
npx drizzle-kit push
```
This will automatically generate a local `local.db` SQLite file in the root workspace and sync the user, profile, and loan tables.

### 4. Start Development Server
Run the local Next.js server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 🔒 Credentials Demo Mode Access

To bypass manual credentials signup and experience full features instantly, click the **"Quick Demo Access"** button on the Login page or use:
* **Email**: \`demo@finguard.ai\`
* **Password**: \`hackathon2026\`

---

## 📂 Project Architecture

```
src/
├── app/
│   ├── (dashboard)/            # Authenticated route group
│   │   ├── dashboard/page.tsx  # Counter dials & Recharts widgets
│   │   ├── analyzer/page.tsx   # Dropzone, presets & term highlighting
│   │   ├── agents/page.tsx     # Tabbed agent strategic reports
│   │   ├── profile/page.tsx    # Net income/expenses setup form
│   │   └── layout.tsx          # Auth redirects & dashboard structure
│   ├── api/
│   │   └── auth/[...nextauth]  # Credentials route handler
│   ├── layout.tsx              # Root HTML shell, fonts & contexts
│   └── page.tsx                # Landing Page with testimonials & CTA
├── components/
│   ├── layout/
│   │   ├── Header.tsx          # Theme toggles & language selector
│   │   └── Sidebar.tsx         # Collapsible sidebar navigation
│   └── ui/
│       ├── Button.tsx          # Animated framer-motion buttons
│       ├── Card.tsx            # Glassmorphism panels
│       └── Input.tsx           # Validation-ready inputs
├── context/
│   ├── AppStateContext.tsx     # Handles profile, scanned loans & translations
│   ├── ThemeContext.tsx        # Manages light/dark modes
│   └── AuthProvider.tsx        # NextAuth Session wrapper
├── db/
│   ├── index.ts                # LibSQL database connection
│   └── schema.ts               # Users, Profiles, and Loans tables
└── utils/
    ├── cn.ts                   # Tailwind class merge helper
    ├── translation.ts          # Multilingual maps (English, Hindi, Tamil)
    ├── analyzerEngine.ts       # OCR parser, risk weights & DTI rules
    └── mockData.ts             # Prestine Safe, Moderate, and Predatory presets
```

---

## ☁️ Vercel Deployment

Deploying FinGuard AI to Vercel is extremely straightforward because we use `@libsql/client`, which has **zero native C++ bindings** (unlike `better-sqlite3`). It is fully compatible with serverless Edge environments.

1. Push your code to a GitHub repository.
2. Link the repository to your Vercel Account.
3. Configure the env variables:
   - `NEXTAUTH_SECRET`: Generate a secure key.
   - `NEXTAUTH_URL`: Your Vercel production URL (e.g. `https://finguard-ai.vercel.app`).
   - `DATABASE_URL`: You can leave this blank (defaults to local file) or link it to a Turso database client url to store records persistently on the cloud.
4. Click **Deploy**.
