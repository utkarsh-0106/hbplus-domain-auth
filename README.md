# HBPlus Domain Auth (React Native + Expo Router + Firebase)

Cross-platform React Native (Mobile + Web) authentication application using Expo Router, Firebase Authentication (Google Provider), Cloud Firestore user persistence, role-based access control (`Admin` / `User`), and strict domain enforcement for `@hbplus.fit`.

## Folder Structure

```text
hbplus-domain-auth/
├── app/
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── login.tsx
│   └── (protected)/
│       ├── _layout.tsx
│       └── dashboard.tsx
├── src/
│   ├── config/
│   │   └── firebase.ts
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── services/
│   │   ├── authService.ts
│   │   └── userService.ts
│   ├── utils/
│   │   └── domainValidator.ts
│   └── components/
│       ├── GoogleSignInButton.tsx
│       ├── RoleBadge.tsx
│       └── ProtectedRoute.tsx
├── .env.example
├── .gitignore
├── app.json
├── netlify.toml
├── package.json
└── tsconfig.json
