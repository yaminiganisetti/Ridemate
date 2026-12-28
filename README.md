# RideMate

A ride-booking web app for bikes, autos and cars, built with React, Vite, Tailwind CSS and Firebase.

India's smartest ride-booking platform. Book bikes, autos, and cars. Share rides, split fares.

---

## Implemented Features

### Frontend
- **Homepage**: Hero, Vehicle fares, Features, Shared Ride section, FAQ
- **Authentication**: Email/password signup + login, Google Sign-In, Forgot password, role-based (user/driver/admin)
- **Booking Flow**: Full multi-step: location input, auto-detect GPS, vehicle selection, fare estimation, driver search, accept, payment, ride status, completion
- **Shared Rides**: Toggle for auto/car only, join existing rides, fare splitting, seat count, real-time updates
- **Payment System**: UPI deep links (PhonePe, GPay, Paytm), Razorpay scaffold, cash, transaction recording
- **Chat System**: Real-time messaging between rider and driver per ride
- **Feedback & Ratings**: Post-ride 5-star rating with comments, updates driver average rating
- **Notifications**: Firebase-based in-app notifications for ride accepted/rejected, driver approval, payment

### Dashboards
- **User Dashboard**: Overview, ride history, payments/transactions, saved places
- **Driver Dashboard**: Online/offline toggle, ride requests (accept/reject), active rides, earnings, history
- **Admin Dashboard**: Driver approvals (view license, approve/reject), all rides table, transactions, analytics, shared ride stats, rating distribution

### Driver Flow
- Multi-step registration (personal info → vehicle → document upload)
- License photo upload to Firebase Storage
- Pending approval state screen
- Admin approve/reject with notifications

### Backend (Firebase)
- Firestore collections: users, drivers, rides, sharedRides, transactions, feedback, notifications, messages
- Security rules (role-based)
- Real-time subscriptions for rides, chat and notifications

---

## Setup and installation

### 1. Clone & Install
```bash
git clone <repo>
cd ridemate
npm install
```

### 2. Firebase Setup
1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable: **Authentication** (Email/Password + Google), **Firestore**, **Storage**, **Cloud Messaging**
3. Copy your Firebase config credentials

### 3. Environment Variables
Copy `.env.example` to `.env.local` and fill in your values:
```bash
cp .env.example .env.local
```

### 4. Firestore Security Rules
Deploy the rules from `src/firebase/firestore.rules`:
```bash
firebase deploy --only firestore:rules
```

### 5. Run Development Server
```bash
npm run dev
```

### 6. Build for Production
```bash
npm run build
firebase deploy
```

---

## Project Structure

```
src/
├── components/
│   ├── booking/      # PaymentModal, RideTrackerModal, FeedbackModal
│   ├── chat/         # ChatModal
│   ├── common/       # Navbar, Footer, DashboardSidebar, DashboardTopbar, LoadingScreen
│   ├── shared/       # SharedRideList
│   └── ui/           # Button, Card, Input, Modal, Badge, Avatar, Spinner, StarRating
├── context/          # AuthContext, NotificationContext, RideContext
├── dashboard/
│   ├── admin/        # AdminDashboard
│   ├── driver/       # DriverDashboard
│   └── user/         # UserDashboard
├── firebase/         # config.js, firestore.rules
├── layouts/          # MainLayout, DashboardLayout
├── pages/
│   ├── auth/         # LoginPage, SignupPage, ForgotPasswordPage
│   ├── booking/      # BookingPage
│   ├── driver/       # DriverRegisterPage, DriverPendingPage
│   └── home/         # HomePage + all sections
├── services/         # authService, rideService, driverService, paymentService, chatService, notificationService, feedbackService
└── utils/            # mapUtils, helpers, pricing
```

---

## Payment Configuration

### UPI
UPI ID is set to `ridemate@ybl` in `src/services/paymentService.js`. Replace with your actual UPI ID.

### Razorpay
Set `VITE_RAZORPAY_KEY_ID` in `.env.local` with your Razorpay Test/Live key.

---

## Test Accounts

After setup, create accounts through the app:
- Sign up as **Rider** → `/signup`
- Sign up as **Driver** → `/signup` (select Driver) → complete registration at `/become-driver`
- Set admin role manually in Firestore: `users/{uid}.role = "admin"`

---

## Responsive Design
- Mobile (320px+)
- Tablet (768px+)  
- Desktop (1280px+)

## Maps and vehicle photos

- **Map:** the homepage and booking page use Leaflet with OpenStreetMap tiles, centred on the Nalchangam origin in `src/data/locations.json`. The line between pickup and destination is straight, matching how distance and fares are calculated. OpenStreetMap's public tile servers are meant for light use. If traffic grows, switch the tile URL in `src/components/common/RideMap.jsx` to a tile provider you have an account with.
- **Vehicle photos:** add your own licensed photos as `public/images/vehicles/bike.webp`, `auto.webp` and `car.webp`. Until a file exists the site shows a plain vehicle icon. See `public/images/vehicles/README.txt`.
- **Dependencies:** run `npm install` after pulling this version, because Leaflet is a new dependency.

## Before launch

- [ ] Set `VITE_SUPPORT_EMAIL` in the deployment environment. The Privacy Policy, Terms, footer and driver pending page show it only when set.
- [ ] Connect your custom domain in your hosting provider, then add it under Firebase Console > Authentication > Settings > Authorized domains.
- [ ] Update `VITE_APP_URL` to the custom domain.
- [ ] Have the Privacy Policy (`/privacy`) and Terms (`/terms`) reviewed by a lawyer. They were drafted from what the code collects and does.
- [ ] UPI payments: the payee is hardcoded as `ridemate@ybl` in `src/components/booking/PaymentModal.jsx`. Replace it with a UPI ID you own before accepting any real payment.
- [ ] Card payments: set `VITE_RAZORPAY_KEY_ID`.
- [ ] Check that no hosting-platform badge or "made with" tag is injected by your host.
