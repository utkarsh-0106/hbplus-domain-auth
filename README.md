# HBPlus Domain-Restricted Google Auth & RBAC Portal

A cross-platform React Native application built with **Expo**, **Expo Router**, and **React Native for Web**, supporting both **Web and Mobile**. The application implements **Google OAuth 2.0**, strict `@hbplus.fit` email domain restriction, **Role-Based Access Control (Admin/User)**, and **Cloud Firestore** user persistence.

## Project Links

- **Live Deployment:** [https://shiny-longma-1a53af.netlify.app/](https://shiny-longma-1a53af.netlify.app/)
- **GitHub Repository:** [https://github.com/utkarsh-0106/hbplus-domain-auth](https://github.com/utkarsh-0106/hbplus-domain-auth)

---

# Setup Instructions

## 1. Clone and Install Dependencies

```bash
git clone https://github.com/utkarsh-0106/hbplus-domain-auth.git
cd hbplus-domain-auth
npm install
```

## 2. Configure Environment Variables

Copy `.env.example` to `.env` or create a `.env` file in the project root and configure your Firebase, domain, and role settings.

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

### Optional Mobile OAuth Variables

If configuring native Google Sign-In on Android/iOS, configure:

```env
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_web_client_id
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=your_android_client_id
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=your_ios_client_id
```

## 3. Firebase & Netlify Prerequisites

- In the **Firebase Console**, enable Google under **Authentication → Sign-in method**.
- Add `localhost` and `shiny-longma-1a53af.netlify.app` under **Authorized domains**.
- Create the **Cloud Firestore `(default)` database** and configure security rules for `users/{uid}`.
- In **Netlify**, ensure the build output directory is set to `dist`.
- Use `npx expo export --platform web` as the build command.
- Ensure SPA routing is configured through `public/_redirects`.

## 4. Run Locally and Build for Web

### Start Web Development Server

```bash
npx expo start --web
```

### Run Expo for Mobile / Cross-Platform Testing

```bash
npx expo start
```

### Export Static Production Bundle for Netlify

```bash
npx expo export --platform web
```

The production bundle is generated in the `dist/` directory.

> **Local Testing Tip:** To test the complete login and dashboard flow locally using a personal Google account, temporarily set `EXPO_PUBLIC_ALLOWED_DOMAIN=gmail.com` in your `.env` file and restart the server. Restore `hbplus.fit` before pushing changes.

---

# Authentication Flow

1. **Login Screen (`/login`):** The user opens the application and sees the login card with a **Continue with Google** button.

2. **Loading State:** Selecting Google Sign-In sets `isSigningIn` to display a loading indicator while authentication runs (`signInWithGoogleWeb` on web; Google auth request + `signInWithGoogleIdToken` on mobile).

3. **Firebase Authentication & Domain Check:** Firebase completes Google OAuth 2.0 and returns the authenticated user profile. `AuthContext` validates the email domain via `src/utils/domainValidator.ts`.

4. **Profile Sync & RBAC Assignment:** If the email belongs to `@hbplus.fit`, the app upserts the user profile in Cloud Firestore under `users/{uid}` and assigns:
   - **Admin:** If listed in `EXPO_PUBLIC_ADMIN_EMAILS`.
   - **User:** Otherwise.

5. **Protected Dashboard & Sign-Out:** Authorized users access the protected dashboard, including `RoleBadge`, user profile details, and sign-out controls. Unauthenticated direct visits to protected routes redirect to `/login`. Signing out clears the session and returns the user to `/login`.

---

# How Domain Restriction Works

- Domain validation is implemented in `src/utils/domainValidator.ts` through `getAllowedDomain` and `isEmailInAllowedDomain`.
- Validation is enforced in `AuthContext` through `enforceDomainAndSync` and the auth state listener.
- The authenticated email is normalized by trimming whitespace and converting it to lowercase.
- The email must contain a non-empty local part before `@` and must exactly match `EXPO_PUBLIC_ALLOWED_DOMAIN` (default: `hbplus.fit`).

### Allowed Users

Users with the `@hbplus.fit` domain:

- Maintain an active authenticated session.
- Have their `users/{uid}` record synchronized in Firestore.
- Are granted access to the dashboard.

### Rejected Users

Users with any non-`@hbplus.fit` domain, such as `@gmail.com`:

- Are immediately signed out using `signOutCurrentUser`.
- Have their user state cleared.
- Are prevented from accessing the dashboard.
- See the following error message:

> Access restricted. Please login using your official domain email.

---

# Project Structure

```text
hbplus-domain-auth/
├── app/
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── login.tsx
│   ├── dashboard.tsx
│   └── (protected)/
│       ├── _layout.tsx
│       └── dashboard.tsx
├── src/
│   ├── components/
│   │   ├── GoogleSignInButton.tsx
│   │   ├── ProtectedRoute.tsx
│   │   └── RoleBadge.tsx
│   ├── config/
│   │   └── firebase.ts
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── services/
│   │   ├── authService.ts
│   │   └── userService.ts
│   └── utils/
│       └── domainValidator.ts
├── public/
│   └── _redirects
├── .env.example
└── package.json
```

---

# Tech Stack

| Category | Technologies |
|---|---|
| Framework | React Native |
| Development Platform | Expo |
| Routing | Expo Router |
| Web Support | React Native for Web |
| Authentication | Google OAuth 2.0, Firebase Authentication |
| Database | Cloud Firestore |
| Access Control | Role-Based Access Control (RBAC) |
| Deployment | Netlify |
| Language | TypeScript |

---

# Key Features

- Cross-platform Web and Mobile application.
- Google OAuth 2.0 authentication.
- Strict `@hbplus.fit` email domain restriction.
- Admin and User role-based access control.
- Cloud Firestore user profile persistence.
- Protected dashboard routes.
- Automatic redirection for unauthorized users.
- Secure session handling and sign-out functionality.
- Netlify deployment support.
