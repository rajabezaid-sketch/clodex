# Clodex - Software Download Platform

## Project Overview
**Domain:** clodex.net  
**Purpose:** A full-stack software download website with admin panel, comment moderation, ad management, AI content generation, visitor analytics, torrent download support, star ratings, and activity logging.
**Language:** English UI, Arabic communication with user

---

## Quick Start for New Agent

### Important URLs
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8001/api
- **Admin Panel:** `/cp-admin-2024/login`
- **Admin Credentials:** `admin@clodex.net` / `admin123`

### Key Files to Review First
1. `/app/backend/server.py` - All API endpoints
2. `/app/frontend/src/services/api.js` - API client
3. `/app/frontend/src/pages/AdminDashboard.jsx` - Admin panel
4. `/app/memory/PRD.md` - This file (full documentation)

---

## What's Been Implemented ✅

### Core Features
| Feature | Status | Location |
|---------|--------|----------|
| Homepage with categories | ✅ | `HomePage.jsx` |
| Software listing with search/filter | ✅ | `SoftwareListPage.jsx` |
| Software detail page | ✅ | `SoftwareDetailPage.jsx` |
| Request Software page | ✅ | `RequestPage.jsx` |
| Comment system (pending approval) | ✅ | Backend + Frontend |
| Dark/Light theme | ✅ | `ThemeContext.jsx`, `index.css` |
| Admin authentication (JWT + 2FA) | ✅ | `server.py`, `AdminLoginPage.jsx` |
| Two-Factor Authentication (TOTP + Email) | ✅ | Settings > Security |
| Comprehensive Settings Page | ✅ | Admin panel (4 tabs) |
| Software CRUD | ✅ | Admin panel |
| Comment moderation | ✅ | Admin panel |
| Software Requests management | ✅ | Admin panel |
| Ad management | ✅ | Admin panel |
| Image upload | ✅ | `/api/admin/upload` |
| AI description generation | ✅ | GPT-4o via Emergent Key |
| **Visitor Analytics Dashboard** | ✅ | Admin Panel > Analytics |
| **Torrent Download Support** | ✅ | Software forms + detail page |
| **About Us Page** | ✅ | `/about` |
| **Contact Us Page** | ✅ | `/contact` |
| **Legal Pages** | ✅ | `/privacy`, `/terms`, `/dmca` |
| **robots.txt** | ✅ | SEO control |
| **Intermediate Download Page** | ✅ | `/download/:slug` |
| **User Management (RBAC)** | ✅ | Admin Panel > Users |
| **⭐ Star Rating System** | ✅ | Software detail + Homepage |
| **🖼️ Auto-Icon Detection (173+ icons)** | ✅ | Admin Panel Add Software |
| **📂 Categories Page** | ✅ | `/categories` |
| **📋 Activity Log** | ✅ | Admin Panel > Activity Log |
| **🎨 Modern UI Theme (Electric & Neon)** | ✅ | CSS with Cyberpunk aesthetics |
| **🏷️ Updated Logo (CloDex.net)** | ✅ | Navbar + Footer |

### NEW - Activity Log Feature (Jan 25, 2026)
- **Location:** Admin Panel > Activity Log (sidebar)
- **Features:**
  - Tracks all admin actions (login, create, update, delete)
  - Table with USER, ACTION, RESOURCE, DETAILS, TIME columns
  - Filter by action type (All Actions dropdown)
  - Filter by resource type (All Resources dropdown)
  - Pagination support
- **APIs:**
  - `GET /api/admin/activity-logs` - Get logs with filters
  - `GET /api/admin/activity-logs/summary` - Get summary statistics

### NEW - Modern UI Theme (Jan 25, 2026)
- **Theme:** Electric & Neon (Cyberpunk aesthetic)
- **Typography:** Outfit font for headings, Inter for body
- **Dark Mode Colors:**
  - Background: `#050505` (Deep black)
  - Primary: `#00F0FF` (Electric cyan)
  - Accent: `#2E5CFF` (Neon blue)
  - Glow effects on hover
- **Features:** Glassmorphism, neon glows, animated cards

### NEW - Enhanced Hero Section (Jan 25, 2026)
- **Large Logo Badge:** CloDex.net with neon glow effects
- **Premium Badge:** "Premium Software Hub" subtitle
- **Trusted Badge:** "#1 Trusted Software Download Site"
- **Popular Searches:** Quick links for IDM, WinRAR, Chrome, VLC, Photoshop
- **Animated Stats:** Gradient text stats with animations

### NEW - Enhanced Footer (Jan 25, 2026)
- **Feature Cards:** 100% Safe & Secure, Fast Downloads, Always Free
- **Newsletter:** Subscription box with email input
- **Social Icons:** Twitter, Facebook, Instagram, YouTube, GitHub
- **Organized Sections:** Quick Links, Categories, Support
- **Copyright:** "© 2026 CloDex.net • Made with ❤️ for software lovers"

### NEW - About Page AdSense Optimization (Jan 25, 2026)
- **Stats Section:** 10,000+ Software Apps, 5M+ Downloads, 50K+ Happy Users, 99.9% Uptime
- **Timeline:** "Our Journey" from 2020-2024
- **Trust Badges:** 100% Safe Downloads, No Malware Guarantee, SSL Encrypted, DMCA Compliant, 24/7 Support
- **Original Content:** Unique, valuable content for AdSense approval

### NEW - Updated Logo (Jan 25, 2026)
- **Format:** CloDex.net with gradient colors
- **Styling:** "Clo" white, "Dex" blue (#3B82F6), ".net" cyan (#06B6D4)
- **Locations:** Navbar, Footer, Admin Panel

### Star Rating System Features
- **Interactive Rating:** Users can rate software 1-5 stars
- **Rating Display:** Stars shown in software cards and detail pages
- **Rating Distribution:** Visual breakdown of ratings by star count
- **IP-based:** One rating per IP per software (can update)
- **APIs:**
  - `GET /api/ratings/{software_id}` - Get ratings summary
  - `POST /api/ratings` - Submit/update rating
  - `GET /api/ratings/{software_id}/user` - Check user's rating

### Role-Based Access Control (RBAC) - FULLY IMPLEMENTED ✅
- **5 User Roles:**
  - **Super Admin:** Full access to everything
  - **Admin:** Full access except user management
  - **Editor:** Can manage software and moderate content
  - **Moderator:** Can moderate comments and manage requests
  - **Viewer:** Read-only access (no create/edit/delete)

### Auto-Icon Detection Feature
- **173+ Software Icons** from img.icons8.com
- **How it works:** Type software name (e.g., "VLC Media Player") and icon auto-detects
- **Message:** "Icon auto-detected! Click to apply if empty."
- **Button:** "Auto Icon" next to Upload button
- **File:** `/app/frontend/src/data/softwareIcons.js`

---

## API Endpoints Summary
```
Public:
GET  /api/software              - List software
GET  /api/software/{slug}       - Get by slug
POST /api/software/{id}/download - Track download
GET  /api/categories            - List categories
GET  /api/comments/{software_id} - Get approved comments
POST /api/comments              - Submit comment
POST /api/requests              - Submit software request
GET  /api/ads                   - Get active ads
POST /api/track/visit           - Track page visit
POST /api/track/download        - Track download
GET  /api/ratings/{software_id} - Get ratings
POST /api/ratings               - Submit rating

Admin (Bearer token required):
POST   /api/admin/login
POST   /api/admin/login/verify-2fa
GET    /api/admin/analytics         - Get analytics dashboard data
GET    /api/admin/activity-logs     - Get activity logs with filters
GET    /api/admin/activity-logs/summary - Get activity summary
GET    /api/admin/2fa/status
POST   /api/admin/2fa/setup/totp
GET    /api/admin/site-settings
PUT    /api/admin/site-settings/general
PUT    /api/admin/site-settings/security
GET    /api/admin/stats
CRUD   /api/admin/software
CRUD   /api/admin/categories
CRUD   /api/admin/comments
CRUD   /api/admin/requests
CRUD   /api/admin/ads
CRUD   /api/admin/users
POST   /api/admin/upload
POST   /api/admin/ai/generate
```

---

## Database Schema (MongoDB)

### Collections
```javascript
// activity_logs (NEW)
{ id, admin_id, admin_name, admin_email, action, resource_type, resource_id, resource_name, details, ip_address, timestamp }

// admins
{ id, name, email, password (bcrypt), role, permissions[], two_fa_enabled, two_fa_secret, created_at }

// software
{ id, name, slug, description, long_description, category, category_name,
  version, size, image, gallery[], download_links[], torrent_magnet, requirements[],
  downloads, license, os, file_name, tags[], featured, average_rating, rating_count, created_at, updated_at, version_history[] }

// ratings
{ id, software_id, rating, user_name, ip_hash, created_at }

// categories
{ id, name, slug, icon, count }

// comments
{ id, software_id, name, content, status, created_at }

// ads
{ id, name, type, position, image_url, link, adsense_code, enabled, created_at }

// software_requests
{ id, software_name, requester_name, email, description, official_url, status, created_at, notes }

// analytics_visits
{ id, page, referrer, user_agent, ip_hash, country, country_code, timestamp, date }

// analytics_downloads
{ id, software_id, software_name, link_index, ip_hash, country, country_code, referrer, timestamp, date }
```

---

## Tech Stack
- **Frontend:** React 18, TailwindCSS, Framer Motion, Shadcn UI, Axios, react-helmet-async
- **Backend:** FastAPI, Motor (async MongoDB), PyJWT, bcrypt, aiofiles, pyotp, qrcode
- **Database:** MongoDB (localhost:27017, db: test_database)
- **AI:** OpenAI GPT-4o via `emergentintegrations` library
- **Fonts:** Outfit (headings), Inter (body), JetBrains Mono (code)

---

## File Structure
```
/app/
├── backend/
│   ├── .env
│   ├── requirements.txt
│   ├── server.py            # Main FastAPI app
│   ├── uploads/
│   └── tests/
│       ├── test_clodex_api.py
│       ├── test_analytics_tracking.py
│       └── test_activity_logs.py
│
├── frontend/
│   ├── .env
│   ├── package.json
│   └── src/
│       ├── components/
│       │   ├── Footer.jsx       # Updated logo
│       │   ├── Navbar.jsx       # Updated logo
│       │   ├── StarRating.jsx
│       │   └── ui/
│       ├── data/
│       │   └── softwareIcons.js # 173+ icons
│       ├── pages/
│       │   ├── AdminDashboard.jsx # With Activity Log section
│       │   ├── CategoriesPage.jsx
│       │   └── ...
│       ├── services/
│       │   └── api.js           # With getActivityLogs
│       └── index.css            # Electric & Neon theme
│
├── memory/
│   ├── PRD.md
│   ├── CHANGELOG.md
│   └── ROADMAP.md
│
├── design_guidelines.json
└── test_reports/
    └── iteration_*.json
```

---

## Testing Status
- **Backend:** All tests passed (100%)
- **Frontend:** All UI tests passed (100%)
- **Last Test:** iteration_11.json - Activity Log, Logo, Auto-Icon, Theme tested
- **Test files:**
  - `/app/backend/tests/test_activity_logs.py`

---

## Pending/Future Tasks

### P1 - High Priority
- [ ] Implement real email notifications (currently MOCKED - logs to console)
- [ ] Connect to external storage servers (S3/FTP)

### P2 - Medium Priority
- [ ] Refactor monolithic files (`server.py`, `AdminDashboard.jsx`)
- [ ] AI provider selection in settings
- [ ] Related software suggestions
- [ ] AdSense approval optimizations

### P3 - Future Ideas
- [ ] User accounts and favorites
- [ ] Software update notifications
- [ ] Multi-language support

---

## Known Issues / Mocked APIs
- **Email Notifications:** MOCKED - logs to console instead of sending real emails
- **Contact Form:** Frontend-only simulation

---

## Environment Variables

### Backend (.env)
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
CORS_ORIGINS=*
EMERGENT_LLM_KEY=sk-emergent-xxxxx
```

### Frontend (.env)
```
REACT_APP_BACKEND_URL=https://[preview-url]
```

---

## Commands Reference

```bash
# Restart services
sudo supervisorctl restart backend
sudo supervisorctl restart frontend

# View logs
tail -f /var/log/supervisor/backend.err.log
tail -f /var/log/supervisor/frontend.err.log

# Run tests
cd /app/backend && python -m pytest tests/ -v

# Install dependencies
cd /app/backend && pip install -r requirements.txt
cd /app/frontend && yarn install
```

---

## Last Updated
- **Date:** January 25, 2026
- **Status:** Activity Log, Modern Theme, Updated Logo Complete ✅
- **Last Test:** All passed (100%) - iteration_11.json
