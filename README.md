# SiteCraft — Multi-Industry Business Website Builder Platform

Full-stack no-code platform allowing business clients to create an account, submit business details & media, preview industry-tailored website templates, pay securely via **Razorpay**, publish instantly to a **unique custom URL** (`/site/:slug`), and edit details live post-launch.

## Tech Stack

- **Frontend (`frontend/`)**: React + Vite + React Router v7 + Axios + Lucide Icons
- **Backend (`backend/`)**: Express (`express-generator` scaffold) + Mongoose + JWT + `bcryptjs` + Multer + Razorpay + CORS
- **Database**: MongoDB (`users`, `business_profiles`, `templates`, `industry_themes`, `orders_payments`)

## Folder Structure

```
Multi-Industry-Platform/
├── backend/
│   ├── app.js
│   ├── bin/www
│   ├── config/db.js
│   ├── middleware/             # auth.js (JWT), upload.js (Multer), errorHandler.js
│   ├── models/                 # User, BusinessProfile, Template, IndustryTheme, OrderPayment
│   ├── routes/                 # auth, themes, website, upload, orders (Razorpay), public
│   ├── seed/                   # Auto-seeds plans & industry themes on startup
│   ├── utils/                  # slugify.js, mapEmbed.js, validators.js
│   └── public/uploads/         # Local uploaded images served at /uploads
└── frontend/
    └── src/
        ├── api/
        │   ├── axiosInstance.js
        │   ├── auth/authApi.js
        │   ├── themes/themesApi.js
        │   ├── website/websiteApi.js
        │   ├── upload/uploadApi.js
        │   ├── orders/ordersApi.js
        │   └── public/publicApi.js
        ├── context/AuthContext.jsx
        ├── components/         # Navbar, ImageUploadField, GoogleMapPreview, CheckoutModal, TemplatePreviewModal
        ├── components/templates/ # SiteRenderer + Basic, Standard, Professional, Premium templates
        ├── pages/              # Landing, Login, Register, Dashboard, BusinessForm, Templates, PublicSite
        └── styles/index.css
```

## Quick Start

### 1. Configure Environment Variables

Update `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/multi_industry_platform
JWT_SECRET=replace_with_a_strong_random_secret
CLIENT_ORIGIN=http://localhost:5173
PUBLIC_BASE_URL=http://localhost:5173
RAZORPAY_KEY_ID=rzp_test_your_key_id_here
RAZORPAY_KEY_SECRET=your_razorpay_key_secret_here
```

*(Get Razorpay API keys from **Razorpay Dashboard → Account & Settings → API Keys**. Use Test Mode keys for development/evaluation.)*

### 2. Run Backend & Frontend

```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm install
npm start

# Terminal 2 — Frontend (port 5173)
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.
