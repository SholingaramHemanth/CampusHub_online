# 🎓 Campus Event Transparency Hub

A full-stack web application for managing campus events with QR check-ins, OTP email verification, role-based access, and auto certificate generation.

---

## ✨ Features

### Authentication
- **Sign up** with email, name, role (student/organizer), department, student ID
- **OTP verification** via Gmail (Nodemailer) — 6-digit code, 10-min expiry
- **JWT-based login** with auto token refresh
- **Role-based access** (student vs organizer)

### Events
- Create, read, update, delete events (organizers only)
- Filter by category, status, search by title
- Registration with capacity limits and deadlines
- Attendee progress bar and count

### QR Code Check-In
- Auto QR code generated on event creation
- Students scan QR → instant check-in
- Manual check-in by organizer
- Real-time attendee list with check-in status

### Certificate Generation
- Auto-generates styled PNG certificates using `canvas`
- Only issued after QR check-in
- Downloads directly to browser

### Dashboard
- Personalized greeting with stats
- Upcoming events preview
- Recent activity feed

---

## 🏗️ Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, React Router 6, Lucide Icons |
| Styling | Custom CSS-in-JS with CSS variables (dark theme) |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Email | Nodemailer (Gmail) |
| QR Codes | `qrcode` npm package |
| Certificates | `canvas` npm package |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Gmail account with App Password

### 1. Clone & Install

```bash
# Install root dependencies
npm install

# Install all (server + client)
npm run install:all
```

### 2. Configure Environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/campus_hub
JWT_SECRET=your_super_secret_key_here
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASSWORD=xxxx_xxxx_xxxx_xxxx
CLIENT_URL=http://localhost:3000
```

**Getting Gmail App Password:**
1. Go to Google Account → Security
2. Enable 2-Factor Authentication
3. Search "App passwords" → Generate one for "Mail"
4. Use the 16-character password (no spaces)

### 3. Start Development

```bash
# From project root — starts both server (5000) and client (3000)
npm run dev
```

Or separately:
```bash
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
cd client && npm start
```

### 4. Open App
Visit: **http://localhost:3000**

---

## 📁 Project Structure

```
campus-event-hub/
├── client/                    # React frontend
│   └── src/
│       ├── pages/
│       │   ├── LoginPage.js
│       │   ├── RegisterPage.js
│       │   ├── OTPPage.js
│       │   ├── DashboardPage.js
│       │   ├── EventsPage.js
│       │   ├── EventDetailPage.js
│       │   ├── CreateEventPage.js
│       │   ├── AttendancePage.js
│       │   ├── ProfilePage.js
│       │   └── CheckInPage.js
│       ├── components/
│       │   └── dashboard/
│       │       └── Layout.js    # Sidebar navigation
│       ├── context/
│       │   └── AuthContext.js
│       └── utils/
│           └── api.js           # Axios with JWT interceptor
│
└── server/                    # Express backend
    ├── models/
    │   ├── User.js
    │   └── Event.js
    ├── routes/
    │   ├── auth.js              # Register, login, OTP, profile
    │   ├── events.js            # CRUD events + QR
    │   ├── attendance.js        # Register, check-in, history
    │   └── certificates.js     # Canvas certificate generation
    ├── middleware/
    │   └── auth.js              # JWT + role guards
    └── utils/
        └── mailer.js            # Nodemailer templates
```

---

## 🔐 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/verify-otp` | Verify email OTP |
| POST | `/api/auth/resend-otp` | Resend OTP |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get profile (auth) |
| PATCH | `/api/auth/me` | Update profile (auth) |

### Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | List events (filters) |
| GET | `/api/events/:id` | Get event detail |
| POST | `/api/events` | Create event (organizer) |
| PATCH | `/api/events/:id` | Update event (organizer) |
| DELETE | `/api/events/:id` | Delete event (organizer) |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/attendance/register/:eventId` | Register for event |
| DELETE | `/api/attendance/register/:eventId` | Unregister |
| POST | `/api/attendance/checkin/:code` | QR check-in |
| GET | `/api/attendance/my/history` | My attendance history |

### Certificates
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/certificates/generate/:eventId` | Download certificate PNG |

---

## 🎨 Design System

The UI uses a custom dark theme with:
- **Fonts**: Syne (headings) + DM Sans (body)
- **Colors**: Deep purple (`#6c47ff`), Cyan (`#00d4ff`), Dark backgrounds
- **Components**: Glass morphism cards, animated badges, gradient accents
- **Animations**: Fade-up entries, shimmer skeletons, smooth transitions

---

## 📝 License
MIT
