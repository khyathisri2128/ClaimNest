# ClaimNest 🛡️

ClaimNest is a real-time, AI-assisted Insurance Claims Management System built using the MERN stack to simplify and digitalize the insurance claim lifecycle. The platform enables policyholders to submit claims, upload supporting documents, complete KYC verification, and track claim progress online, while providing insurance agents with a centralized dashboard to review, manage, and update claims.

The application integrates automated claim risk assessment, AI-assisted user support, secure document storage using MongoDB GridFS, JWT-based authentication, and real-time updates using Socket.IO to deliver a scalable and user-friendly insurance claims management experience.

---

## 🌟 Key Features

* **100% Online Claim Filing**: Customers submit insurance claims (Health, Auto, Home, Life) and upload supporting files without visiting an insurance office.
* **Automated Claim Risk Assessment**: Automatically calculates a claim risk score based on claim amount and file quantity, flagging high-risk submissions in real time.
* **Dual-Mode AI Companion**: An interactive floating chatbot powered by the Gemini API, with a deterministic local NLP rules engine fallback, that guides users, checks document requirements, and directs users to relevant claim forms.
* **Real-Time Dashboard Updates**: Socket.IO-powered event notifications broadcast claim submissions, agent notes, and status updates across user and agent dashboards instantly.
* **Robust File Storage**: Multipart files uploaded by users are processed in memory and streamed directly into MongoDB GridFS collections (`documents.files` and `documents.chunks`).
* **Secure Access**: Two-factor OTP authentication sent via email during login and registration, reinforced with JWT Access/Refresh token rotation.

---

## 🛠️ Technology Stack

### Frontend
* **Core**: React.js (Vite configuration), React Router (v6)
* **State & Networking**: Redux Toolkit, Axios (equipped with authorization request/response refresh interceptors)
* **Real-Time Client**: Socket.io-client
* **Design & Icons**: Tailwind CSS, Lucide React

### Backend
* **Runtime & Framework**: Node.js, Express.js (v5)
* **Database & Storage**: MongoDB, Mongoose, GridFS
* **Real-Time Server**: Socket.io (v4)
* **Security & Communications**: JWT, bcryptjs, Multer (Memory Storage), Nodemailer (SMTP transport)

---

## 📂 Project Structure

```text
ClaimNest/
├── backend/
│   ├── config/          # Database and GridFS configurations
│   ├── controllers/     # Controller logic (Auth, Claims, AI, Inquiries)
│   ├── middlewares/     # JWT authentication & Multer upload buffers
│   ├── models/          # Mongoose Schemas (Customer, Agent, Claim, Inquiry, OTP)
│   ├── routes/          # Express API route endpoints
│   ├── utils/           # Nodemailer email configuration helper
│   ├── server.js        # Main application gateway & Socket.io server
│   └── package.json
│
└── frontend/
    ├── public/          # Public assets
    ├── src/
    │   ├── components/  # Reusable UI elements (Floating Bot, Navbars, Route guards)
    │   ├── pages/       # Portal views (Dashboards, Login, Strategy)
    │   ├── redux/       # Redux slices (Auth, Claims, store config)
    │   ├── utils/       # Axios API config & Socket singleton connection
    │   ├── App.jsx      # Route management & Lazy loaders
    │   └── main.jsx
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites
* [Node.js](https://nodejs.org/en/) (v18+ recommended)
* [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) or a local MongoDB community instance

### Setup Backend

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` root:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_access_secret
   JWT_REFRESH=your_jwt_refresh_secret
   EMAIL_USER=your_smtp_email_address
   EMAIL_PASS=your_smtp_app_password
   GEMINI_API_KEY=your_google_gemini_api_key (optional - falls back to local NLP)
   ```
4. Start the backend server in development mode:
   ```bash
   npm run dev
   ```

### Setup Frontend

1. Navigate to the `frontend` folder:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:5173](http://localhost:5173) in your browser to view the application.

---

## ⚡ API Endpoints

### Authentication
* `POST /api/auth/register` — Register a customer and send email OTP
* `POST /api/auth/register-agent` — Register an agent and send email OTP
* `POST /api/auth/login` — Validate credentials and dispatch login OTP
* `POST /api/auth/verify-otp` — Verify OTP; issues Access and Refresh tokens
* `POST /api/auth/refresh` — Rotate expired access tokens using a refresh token

### Claims (Requires JWT Authorization)
* `POST /api/claims` — Create claim + upload files to GridFS (Customer only)
* `GET /api/claims` — Retrieve list of claims (Customers view own; Agents view all)
* `PUT /api/claims/:id` — Update status and edit agent notes (Agent only)
* `PUT /api/claims/:id/kyc` — Submit Aadhaar, PAN, and bank details for claim verification (Customer only)
* `GET /api/claims/document/:fileId` — Download file attachment binary from GridFS

### AI & Support
* `POST /api/ai/chat` — Conversational query handler for the chatbot companion
* `POST /api/inquiries` — Publicly submit support inquiries (Guests & Customers)
* `GET /api/inquiries` — Fetch all customer inquiries (Agent only)
* `PUT /api/inquiries/:id/reply` — Send email response to inquiry and mark as Resolved (Agent only)
