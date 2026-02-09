# Clodex Changelog

## [2.1.0] - 2026-01-25

### Added
- **Visitor Analytics Dashboard** in Admin Panel
  - Total visitors, page views, downloads tracking
  - Daily traffic chart
  - Top countries breakdown
  - Traffic sources (referrers)
  - Top downloaded software
  - Time period filters (7, 30, 90 days)
  
- **Torrent Download Support**
  - Magnet link field in Add/Edit Software forms
  - Magnet link field in New Version forms
  - "Download via Torrent" button on software detail pages
  - Orange-themed torrent button with magnet icon
  - Torrent download tracking in analytics

- **About Us Page** (`/about`)
  - Mission statement
  - Company values (Security, Downloads, Community, Quality, Updates, Free)
  - Contact CTA

- **Contact Us Page** (`/contact`)
  - Contact form with Name, Email, Subject, Message
  - Email info card
  - Software requests link
  - Response time info

- **Footer Improvements**
  - Added About, Contact links
  - Added Request Software link
  - Information section with email

### Fixed
- Backend bug: `torrent_magnet` field not saving when creating new software
- Added `torrent_magnet` to `NewVersionCreate` model
- Added `torrent_magnet` to `SoftwareResponse` model

### Technical
- New tracking APIs: `/api/track/visit`, `/api/track/download`
- New analytics APIs: `/api/admin/analytics`, `/api/admin/analytics/downloads`
- PageTracker component for automatic page tracking
- New MongoDB collections: `analytics_visits`, `analytics_downloads`, `analytics_daily`

---

## [2.0.0] - 2026-01-24

### Added
- **Security Suite**
  - Two-Factor Authentication (TOTP via Authenticator App)
  - Two-Factor Authentication (Email OTP)
  - Trusted devices management
  - Security policies configuration

- **User Management System**
  - Role-based access control (RBAC)
  - Roles: Super Admin, Admin, Editor, Moderator, Viewer
  - User CRUD operations
  - Password reset functionality

- **Ad Revenue Optimization**
  - Intermediate download page with timer
  - Multiple ad placement slots
  - AdSense code support

- **Legal Pages**
  - Privacy Policy (`/privacy`)
  - Terms of Service (`/terms`)
  - DMCA Policy (`/dmca`)

- **SEO Control**
  - `robots.txt` file
  - Meta tags management

- **UI Improvements**
  - Theme toggle in admin panel
  - Improved light theme colors

### Technical
- Added `pyotp`, `qrcode` libraries for 2FA
- New MongoDB collections: `site_settings`
- Extended `admins` collection with role, 2FA fields

---

## [1.0.0] - 2026-01-23

### Initial Release
- Software download platform
- Admin panel with CRUD operations
- Category management
- Comment system with moderation
- Ad management
- AI description generation (GPT-4o)
- Dark/Light theme support
- Software request system
- JWT authentication
