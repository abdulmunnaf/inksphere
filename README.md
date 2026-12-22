<div align="center">

# 📚 BiblioDrop — Online Book Delivery Management System

**Democratizing access to books by connecting avid readers and students with local libraries and independent book collections.**

[![Live Site](https://img.shields.io/badge/🌐_Live_Site-BiblioDrop-059669?style=for-the-badge)](https://inksphere-two.vercel.app)
[![Client Repo](https://img.shields.io/badge/GitHub-Client-181717?style=for-the-badge&logo=github)](https://github.com/munnaf-ahmed/inksphere)
[![Server Repo](https://img.shields.io/badge/GitHub-Server-181717?style=for-the-badge&logo=github)](https://github.com/munnaf-ahmed/inksphere-server)

</div>

---

## 📖 Project Overview & Purpose

Traditional library systems require physical visits, creating significant barriers for busy working professionals, remote students, and rural readers. **BiblioDrop** bridges this gap by creating an intuitive online doorstep delivery ecosystem:

1. **Readers (Users)** can browse local library collections, request doorstep delivery by paying nominal flat delivery fees via **Stripe Checkout**, track deliveries in real-time, and leave **Verified Reviews** on books they have physically received.
2. **Librarians / Book Providers** can list their inventory with high-resolution image hosting via **imgBB API**, manage approval states, and advance deliveries through their lifecycle (`Pending` → `Dispatched` → `Delivered`).
3. **Admins** oversee the entire marketplace: governing user roles, moderating the **Book Approval Queue**, forcibly controlling circulation listings, and auditing all financial transactions.

---

## 🔑 Evaluator Test Credentials

| Role | Email | Password | Access Path |
|---|---|---|---|
| **Admin** | `admin@gmail.com` | `Admin@123` | `/dashboard/admin` |
| **Librarian** | `eleanor.library@gmail.com` | `Admin@123` | `/dashboard/librarian` |
| **Reader / User** | Any registered email or Google OAuth | Provided on signup | `/dashboard/user` |

---

## ✨ Key Features & Requirements Matrix

### 👤 Readers (Users)
- **Browse & Discovery**: Advanced search by title/author, category filters, delivery fee range sliders, and availability badges (`Available` / `Checked Out`).
- **Server-Side Pagination**: Clean 8–12 books per page with navigation controls.
- **Doorstep Delivery Request**: Seamless checkout via Stripe to pay the delivery fee.
- **Verified Review System (Challenge Requirement)**: Strict backend verification ensuring *only users with a completed `Delivered` order for that specific book can leave a 1–5 star rating and comment*.
- **Personal Dashboard (`/dashboard/user`)**: Recharts spending analytics, Delivery History table with status badges, My Reading List gallery of delivered books, My Reviews manager (with edit/delete powers), and personal Wishlist.

### 🏛️ Librarians (Providers)
- **List Inventory with imgBB Hosting**: Add books with title, author, description, fee, category, and direct file upload to imgBB API.
- **Pending Approval Workflow**: When a book is added, its status is strictly set to `Pending Approval` (hidden from public browse until Admin approves).
- **Publishing Control**: Librarians cannot publish `Pending Approval` books. However, once approved, they can freely toggle between `Published` and `Unpublished`.
- **Delivery Management**: Table of client delivery requests with ability to update status (`Pending` → `Dispatched` → `Delivered`).
- **Librarian Dashboard (`/dashboard/librarian`)**: Recharts monthly earnings, active requests count, and mini-list of most requested titles.

### 🛡️ Admin Oversight
- **Master Dashboard (`/dashboard/admin`)**: Total users, total books, total deliveries, total revenue, Recharts monthly growth bar chart, and **Pie Chart of books by category**.
- **Book Approval Queue**: Review all `Pending Approval` submissions with one-click **"Approve & Publish"** or **"Delete"** controls.
- **User Role Administration**: Table of all users with live role switches (`admin`, `librarian`, `user`), ban/unban toggles, and deletion.
- **Manage All Books**: Platform-wide catalog view with forced unpublish and permanent deletion capabilities.
- **All Transactions**: Audited table with transaction ID, borrower email, provider email, fee amount, status, and date.

### 🌐 System-Wide Features
- **Authentication via Better Auth**: Email/password and Google OAuth with role selection on registration.
- **JWT & Session Security**: Protected API endpoints verify tokens from cookies and headers.
- **Persistent Dark/Light Mode**: Full theme toggle persisted across client visits.
- **Framer Motion Animations**: Interactive sliders, micro-interactions, and responsive transitions.
- **Responsive Layout**: Designed for mobile (2-col grid), tablet (3-col), and desktop (4-col).

---

## 🛠️ Technology Stack & Dependencies

### Frontend (`inksphere`)
| Package | Version | Purpose |
|---|---|---|
| **Next.js** | `^16.2.9` | React framework with App Router & Server Actions |
| **React** | `19.2.4` | Component UI library |
| **Tailwind CSS** | `^4.0.0` | Modern utility styling |
| **HeroUI** | `^3.2.1` | Accessible component primitives |
| **Better Auth** | `^1.6.19` | Modern authentication framework |
| **Framer Motion** | `^12.40.0` | Homepage and card animations |
| **Recharts** | `^3.8.1` | Analytics charts (Pie, Bar, Area) |
| **@stripe/stripe-js & stripe** | `^9.8.0 / ^22.2.2` | Stripe payment checkout integration |
| **react-toastify** | `^11.1.0` | Global notifications and alerts |
| **@gravity-ui/icons** | `^2.18.0` | Modern UI icon set |

### Backend (`inksphere-server`)
| Package | Version | Purpose |
|---|---|---|
| **Node.js** | `v20+` | Server runtime |
| **Express.js** | `^5.2.1` | REST API routing |
| **MongoDB Driver** | `^7.3.0` | MongoDB Atlas database connectivity |
| **jsonwebtoken** | `^9.0.3` | JWT token validation |
| **cookie-parser** | `^1.4.7` | Secure cookie handling |
| **cors** | `^2.8.6` | Cross-origin resource sharing |
| **dotenv** | `^17.4.2` | Environment variable management |
| **stripe** | `^22.2.2` | Payment verification |

---

## 🚀 Local Development Setup

### 1. Backend Server Setup
```bash
cd "inksphere-server"
npm install
npm start
```
*The server will start on `http://localhost:8000`.*

### 2. Frontend Client Setup
```bash
cd "inksphere"
npm install
npm run dev
```
*The Next.js client will start on `http://localhost:3000`.*

---

## 🔐 Environment Variables Configuration

### Frontend (`inksphere/.env.local`)
```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.hxabom1.mongodb.net/?appName=Cluster0
AUTH_DB_NAME=ink-sphere
BETTER_AUTH_SECRET=bibliodrop_secret_key_super_secure_2026_jwt_token_auth
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BASE_URL=http://localhost:8000
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
IMGBB_API_KEY=6d207e02198a847aa5fb70a8b901e43a
```

### Backend (`inksphere-server/.env`)
```env
PORT=8000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.hxabom1.mongodb.net/?appName=Cluster0
JWT_SECRET=bibliodrop_jwt_secret_token_key_2026_production
STRIPE_SECRET_KEY=sk_test_...
CLIENT_URL=http://localhost:3000
```

---

## 📄 License
This project is licensed under the MIT License — designed for educational evaluation and production deployment.