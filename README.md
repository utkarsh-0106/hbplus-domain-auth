# HBPlus Domain-Restricted Authentication & RBAC Portal

A React Native / Expo web application implementing **Google OAuth authentication**, **strict organizational domain restriction (`@hbplus.fit`)**, **Cloud Firestore user persistence**, and **Role-Based Access Control (`Admin` / `User`)**.

- **Live Production App:** [https://shiny-longma-1a53af.netlify.app/](https://shiny-longma-1a53af.netlify.app/)
- **Source Repository:** [https://github.com/utkarsh-0106/hbplus-domain-auth](https://github.com/utkarsh-0106/hbplus-domain-auth)

---

## Core Features Implemented

- **Google OAuth 2.0 Sign-In:** Integrated Firebase Authentication for seamless web-based Google Sign-In.
- **Strict Domain Enforcement (`@hbplus.fit`):** Validates the authenticated email domain immediately upon login. Any account outside `hbplus.fit` is rejected, signed out automatically, and shown an access-restriction message.
- **Role-Based Access Control (RBAC):** Automatically assigns `Admin` or `User` roles based on configured administrator emails (`EXPO_PUBLIC_ADMIN_EMAILS`) and renders role-specific controls and views on `/dashboard`.
- **Cloud Firestore Persistence:** Stores and updates authenticated user profiles under `users/{uid}` (`uid`, `email`, `displayName`, `role`, `createdAt`, `lastLogin`).
- **Protected Route Guards & SPA Routing:** Redirects unauthenticated visitors from `/dashboard` to `/login` and handles client-side route refreshes cleanly on Netlify via `public/_redirects`.
- **Production Firestore Security Rules:** Server-side rules enforce `@hbplus.fit` email matching on all reads/writes and restrict profile updates to the account owner or an `Admin`.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend Framework** | React Native, Expo SDK, Expo Router |
| **Language** | TypeScript |
| **Authentication** | Firebase Authentication (Google Provider) |
| **Database** | Cloud Firestore (`(default)` database) |
| **Hosting & CI/CD** | Netlify (Continuous Deployment from `main`) |

---

## Project Structure

```text
hbplus-domain-auth/
├── app/
│   ├── _layout.tsx          # Root navigation layout and auth state listener
│   ├── index.tsx            # Entry redirect handler
│   ├── login.tsx            # Google Sign-In screen & domain rejection UI
│   └── dashboard.tsx        # Protected RBAC dashboard (Admin / User views)
├── src/
│   ├── config/
│   │   └── firebase.ts      # Firebase App, Auth, and Firestore initialization
│   └── services/
│       └── authService.ts   # Google OAuth flow, domain guard, & Firestore user sync
├── public/
│   └── _redirects           # Netlify SPA fallback rule (/* /index.html 200)
├── .env.example             # Environment variable template
└── package.json
```

---

## How to Access & Test the Live App

1. Open the live deployment: **[https://shiny-longma-1a53af.netlify.app/](https://shiny-longma-1a53af.netlify.app/)**
2. **Domain Restriction Check (Publicly Verifiable):**
   - Click **Sign in with Google** and select any personal `@gmail.com` or external workspace account.
   - The app completes OAuth verification, detects that the domain does not match `@hbplus.fit`, signs the session out immediately, and displays:
     > `Access restricted. Please login using your official domain email.`
3. **Authorized Access (`@hbplus.fit`):**
   - Signing in with an `@hbplus.fit` Google account persists the user profile to Firestore and grants access to `/dashboard`.
   - Emails listed in `EXPO_PUBLIC_ADMIN_EMAILS` (`admin@hbplus.fit`, `ops@hbplus.fit`) receive `Admin` privileges; all other `@hbplus.fit` accounts receive `User` privileges.
4. **Route Guard Check:**
   - Navigating directly to [https://shiny-longma-1a53af.netlify.app/dashboard](https://shiny-longma-1a53af.netlify.app/dashboard) without an active session redirects automatically to `/login`.

---

## Local Development Setup

### 1. Clone & Install Dependencies

```bash
git clone [https://github.com/utkarsh-0106/hbplus-domain-auth.git](https://github.com/utkarsh-0106/hbplus-domain-auth.git)
cd hbplus-domain-auth
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory using `.env.example` as a reference:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
EXPO_PUBLIC_ALLOWED_DOMAIN=hbplus.fit
EXPO_PUBLIC_ADMIN_EMAILS=admin@hbplus.fit,ops@hbplus.fit
```

*(Note: To test full login and dashboard flows locally with a personal Google account, temporarily set `EXPO_PUBLIC_ALLOWED_DOMAIN=gmail.com` in your local `.env` and restart the dev server.)*

### 3. Start the Web Development Server

```bash
npx expo start --web
```

### 4. Build Static Production Bundle

```bash
npx expo export --platform web
```

The production-ready static bundle outputs to `dist/`.

---

## Firestore Security Rules

The Cloud Firestore `(default)` database enforces domain and role restrictions on the server side:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAllowedDomain() {
      return request.auth != null &&
        request.auth.token.email != null &&
        request.auth.token.email.matches('.*@hbplus\\.fit$');
    }

    match /users/{userId} {
      allow read: if isAllowedDomain();
      allow create, update: if isAllowedDomain() && (
        request.auth.uid == userId ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'Admin'
      );
    }
  }
}
```
