# CraftPass - Digital Product Passport for Traditional Crafts

Hackathon-ready MERN prototype for **SOAIDEATHON-S8 - Authenticity and Fair-Trade Digital Passport for Traditional Crafts**.

CraftPass lets sellers register traditional craft products, upload material evidence, run AI Verification, generate QR-linked Digital Product Passports, record buyer purchases, publish verified reviews, report concerns, manage warranty claims, and maintain a tamper-evident audit trail.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, React Router, Redux Toolkit, Axios, React Hot Toast, React Icons, Recharts, QR rendering
- Backend: Node.js, Express, MongoDB, Mongoose, JWT access/refresh auth, bcrypt, multer, Cloudinary, Google Gemini, QRCode, PDFKit
- Deployment: Vercel frontend, Render backend, MongoDB Atlas, Cloudinary

## Folder Structure

```text
backend/
  src/
    config/ controllers/ middleware/ models/ routes/ seed/ services/ utils/
    app.js
    server.js
frontend/
  src/
    components/ constants/ hooks/ layouts/ pages/ services/ slices/ store/ utils/
    App.jsx
    main.jsx
```

## Core Features

- Seller and buyer registration with profile photo upload
- JWT access token plus HTTP-only refresh cookie
- Role-based SELLER, BUYER, ADMIN access
- Multi-step Create Digital Product Passport flow
- Material Evidence upload as invoice/receipt/proof, never “prescription”
- Gemini service abstraction with manual review fallback
- Product statuses: DRAFT, PENDING, AI_REVIEW, APPROVED, MANUAL_REVIEW, REJECTED, SUSPENDED, BLACKLISTED
- QR URL uses a secure public token, not embedded product data
- QR PNG/PDF generation for approved products
- Public `/verify/:publicToken` Buyer Verification page
- Purchase registration and seller confirmation/shipping/delivery flow
- Digital warranty creation after delivery
- Verified buyer reviews, one per purchase
- Report a Concern workflow and admin resolution
- Transparent Trust Score model and recalculation
- Tamper-Evident Audit Trail using chained hashes
- Demo seed data for Madhubani, Banarasi textile, bamboo craft, terracotta, and Pattachitra

## Local Setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Backend runs on `http://localhost:5000`, frontend on `http://localhost:5173`.

## Environment Variables

Backend:

```env
PORT=5000
MONGO_URI=your_mongodb_connection
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
GEMINI_API_KEY=your_gemini_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

Frontend:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Do not commit real `.env` files.

## Seed Demo Data

```bash
cd backend
npm run seed
```

Demo login:

- Admin: `admin@craftpass.demo` / `Password@123`
- Seller: `sita@craftpass.demo` / `Password@123`
- Buyer: `buyer1@craftpass.demo` / `Password@123`

## API Summary

- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me`
- Seller: `GET /api/seller/dashboard`, `GET|PUT /api/seller/profile`, products, purchases, reviews, complaints, trust score
- Products: `POST /api/products`, `GET|PUT|DELETE /api/products/:id`, `POST /api/products/:id/submit`, `GET /api/products/:id/verification`
- Invoices: `POST /api/invoices`, `GET /api/invoices/:id`, `GET /api/invoices/product/:productId`
- Passport: `GET /api/passport/:productId`, `GET /api/passport/verify/:publicToken`
- QR: `GET /api/qr/:productId`, `GET /api/qr/:productId/pdf`
- Purchases: `POST /api/purchases`, `GET /api/purchases/:id`, `PUT /api/purchases/:id/status`, `GET /api/buyer/purchases`
- Reviews: `POST /api/reviews`, `GET /api/products/:productId/reviews`, `PUT|DELETE /api/reviews/:id`
- Complaints: `POST /api/complaints`, `POST /api/complaints/:id/respond`, `POST /api/complaints/:id/resolve`
- Warranty: `GET /api/warranty/:purchaseId`, `POST /api/warranty/:purchaseId/claim`, `GET /api/warranty/claims`
- Admin: dashboard, sellers, products, invoices, complaints, reviews, audit logs, trust scores, seller/product/invoice moderation

## Gemini Setup

Create a Google AI Studio key and set `GEMINI_API_KEY` on the backend only. If Gemini fails or is unset, product submission continues and becomes `MANUAL_REVIEW` instead of blocking creation.

## Cloudinary Setup

Set Cloudinary variables on the backend. In local development, uploads fall back to `backend/uploads` so the demo can run without Cloudinary.

## MongoDB Atlas

Create an Atlas cluster, allow your local IP and Render outbound access, create a database user, then put the connection string in `MONGO_URI`.

## Vercel Deployment

1. Deploy `frontend` as the Vercel project root.
2. Set `VITE_API_BASE_URL=https://your-render-api.onrender.com/api`.
3. Use the Vercel domain as backend `FRONTEND_URL`.

## Render Deployment

1. Deploy `backend` as the Render service root.
2. Build command: `npm install`
3. Start command: `npm start`
4. Add all backend environment variables.
5. Set `NODE_ENV=production`.
6. Set `FRONTEND_URL=https://your-vercel-app.vercel.app`.

Production refresh cookies use `secure: true` and `sameSite: none`, so both deployments must be HTTPS.

## Demo Flow

1. Seller registers and opens dashboard.
2. Seller creates a Digital Product Passport with product, origin, materials, technique, care instructions, photos, evidence, and fair compensation.
3. Product becomes PENDING/AI_REVIEW and Gemini analyzes submitted evidence.
4. Product becomes APPROVED or MANUAL_REVIEW.
5. Approved product gets QR image and QR PDF.
6. Buyer scans QR and opens public Buyer Verification page.
7. Buyer sees artisan, origin, product, materials, evidence status, fair compensation, authenticity status, and Trust Score.
8. Buyer registers purchase.
9. Seller confirms, ships, and marks delivered.
10. Warranty becomes active.
11. Buyer submits verified review or reports a concern.
12. Admin reviews complaint, evidence, Gemini summary, and audit history.
13. Admin resolves complaint and Trust Score updates.

## Security Notes

- Passwords are bcrypt hashed.
- Refresh token is stored in HTTP-only cookie.
- Access token is stored in Redux/localStorage for prototype use.
- Gemini and Cloudinary secrets stay backend-only.
- Public passport redacts private supplier and invoice details.
- Sellers can modify only their products.
- Critical approved passport edits reset status to PENDING, increment version, regenerate hash, and create audit log.
- QR scan logs avoid unnecessary personal data and flag suspicious scan volume.

## Known Limitations

- AI Verification checks consistency and completeness; it does not physically prove materials.
- Image similarity/counterfeit detection is listed as a future enhancement.
- Local upload fallback is for development only; production should use Cloudinary.
- Payment is intentionally mocked as purchase registration for hackathon scope.

## Future Improvements

- Add image similarity checks for duplicate/counterfeit listings.
- Add cooperative role-specific review queues.
- Add richer invoice OCR extraction.
- Add maps-based scan anomaly detection.
- Add offline QR print batch generation.
