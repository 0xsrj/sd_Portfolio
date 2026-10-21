# Suraj Dhal — Personal Website, Private Vault & CMS

Autonomous developer portfolio, personal vault with row-level security projection, content management system, and integrated SEO/AEO/GEO visibility agent.

---

## 📁 Repository Structure

```
Surajdhal.com/
├── app/                      # Main application & server runtime
│   ├── lib/                  # Core modules (auth, perms, records, render, agent, etc.)
│   ├── public/               # Static assets & vault single-page app
│   ├── data/                 # Local database (db.json), files, and backups
│   ├── server.js             # HTTP server & API router (zero dependencies)
│   ├── package.json          # App scripts & configuration
│   └── start.command         # One-click macOS launcher
│
├── .agents/                  # Antigravity agent customization root
│   └── skills/               # Single canonical library of 23 agent skills
│
├── .21st/                    # 21st.dev component sync & registry lock
│
├── AGENTS.md                 # Master agent guidelines & security rules
├── SEO.md                    # Master SEO/AEO checklist & Core Web Vitals thresholds
├── skills-lock.json          # Skills checksums & version lockfile
└── .gitignore                # Clean git exclusion rules
```

---

## 🚀 Quick Start

### 1. Launch the Local Application
```bash
cd app
node server.js
```
*Or double-click `app/start.command` on macOS.*

### 2. Available Endpoints

| Resource | URL | Purpose |
| :--- | :--- | :--- |
| **Public Website** | [http://localhost:4321/](http://localhost:4321/) | Main developer portfolio & project showcase |
| **Private Vault / CMS** | [http://localhost:4321/vault](http://localhost:4321/vault) | Secure multi-tenant workspace & publishing control |
| **SEO / AEO Audit** | [http://localhost:4321/vault#/agent](http://localhost:4321/vault#/agent) | Local visibility crawler & proposal engine |
| **Sitemap & Robots** | `http://localhost:4321/sitemap.xml` | Public search index manifests |

### 3. Demo Vault Sign-Ins

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Owner** | `owner@vault.local` | `owner-demo` | Full administrative control, SEO audit agent, publishing |
| **Editor** | `editor@vault.local` | `editor-demo` | Record editing & content updates |
| **Viewer** | `viewer@vault.local` | `viewer-demo` | Read-only access to explicitly shared records |

---

## 🛠️ Architecture & Skills

- **Centralized Skills**: All 23 agent skills reside exclusively in `.agents/skills/`.
- **Privacy Boundary**: Strict demarcation between internal vault records and public projections (`PRD §15.4` 22/22 automated tests).
- **Modern Minimalist UI**: High-contrast obsidian dark palette (`#090A0F`, `#00F0FF`, `#6366F1`), 60fps neural particle physics canvas, interactive developer terminal, and 3D gyroscope tilt bento cards.
