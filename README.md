# HBPlus Domain-Restricted Google Auth & RBAC Portal

```latex
\documentclass[11pt,a4paper]{article}
\usepackage[margin=0.8in]{geometry}
\usepackage[T1]{fontenc}
\usepackage[utf8]{inputenc}
\usepackage{lmodern}
\usepackage{xcolor}
\usepackage{hyperref}
\usepackage{listings}
\usepackage{enumitem}
\usepackage{titlesec}
\usepackage{fancyhdr}

\definecolor{primary}{HTML}{1D4ED8}
\definecolor{darktext}{HTML}{0F172A}
\definecolor{mutedtext}{HTML}{475569}
\definecolor{bordergray}{HTML}{CBD5E1}
\definecolor{codebg}{HTML}{F8FAFC}

\hypersetup{
  colorlinks=true,
  linkcolor=primary,
  urlcolor=primary
}

\lstset{
  backgroundcolor=\color{codebg},
  basicstyle=\ttfamily\small\color{darktext},
  frame=single,
  rulecolor=\color{bordergray},
  breaklines=true,
  columns=fullflexible,
  keepspaces=true,
  xleftmargin=6pt,
  xrightmargin=6pt
}

\pagestyle{fancy}
\fancyhf{}
\renewcommand{\headrulewidth}{0.4pt}
\renewcommand{\footrulewidth}{0.4pt}
\lhead{\textcolor{mutedtext}{\small HBPlus Domain-Restricted Google Auth \& RBAC Portal}}
\rhead{\textcolor{mutedtext}{\small README Documentation}}
\cfoot{\textcolor{mutedtext}{\small Page \thepage}}

\titleformat{\section}{\large\bfseries\color{darktext}}{}{0em}{}[\color{bordergray}\titlerule]
\titleformat{\subsection}{\normalsize\bfseries\color{darktext}}{}{0em}{}

\setlength{\parindent}{0pt}
\setlength{\parskip}{6pt}

\begin{document}

{\LARGE\bfseries\color{darktext} HBPlus Domain-Restricted Google Auth \& RBAC Portal}\\[4pt]
A cross-platform React Native application built with \textbf{Expo}, \textbf{Expo Router}, and \textbf{React Native for Web} supporting both \textbf{Web} and \textbf{Mobile}, implementing \textbf{Google OAuth 2.0}, \textbf{strict \texttt{@hbplus.fit} email domain restriction}, \textbf{Role-Based Access Control (\texttt{Admin} / \texttt{User})}, and \textbf{Cloud Firestore} user persistence.

\begin{itemize}[leftmargin=1.5em,itemsep=3pt]
  \item \textbf{Live Deployment:} \url{https://shiny-longma-1a53af.netlify.app/}
  \item \textbf{GitHub Repository:} \url{https://github.com/utkarsh-0106/hbplus-domain-auth}
\end{itemize}

\section{Setup Instructions}

\subsection{1. Clone and Install Dependencies}
\begin{lstlisting}
git clone https://github.com/utkarsh-0106/hbplus-domain-auth.git
cd hbplus-domain-auth
npm install
\end{lstlisting}

\subsection{2. Configure Environment Variables}
Copy \texttt{.env.example} to \texttt{.env} (or create \texttt{.env} in the project root) and configure your Firebase, domain, and role settings:
\begin{lstlisting}
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
EXPO_PUBLIC_ALLOWED_DOMAIN=hbplus.fit
EXPO_PUBLIC_ADMIN_EMAILS=admin@hbplus.fit,ops@hbplus.fit
\end{lstlisting}
\textit{(Optional mobile OAuth variables if configuring native Google Sign-In on Android/iOS: \texttt{EXPO\_PUBLIC\_GOOGLE\_WEB\_CLIENT\_ID}, \texttt{EXPO\_PUBLIC\_GOOGLE\_ANDROID\_CLIENT\_ID}, \texttt{EXPO\_PUBLIC\_GOOGLE\_IOS\_CLIENT\_ID}.)}

\subsection{3. Firebase \& Netlify Prerequisites}
\begin{itemize}[leftmargin=1.5em,itemsep=3pt]
  \item In the \textbf{Firebase Console}, enable \textbf{Google} under \textbf{Authentication -> Sign-in method} and add \texttt{localhost} and \texttt{shiny-longma-1a53af.netlify.app} under \textbf{Authorized domains}.
  \item Create the \textbf{Cloud Firestore} \texttt{(default)} database and configure security rules for \texttt{users/\{uid\}}.
  \item In \textbf{Netlify}, ensure build output is set to \texttt{dist} (\texttt{npx expo export --platform web}) and SPA routing (\texttt{public/\_redirects}) is included.
\end{itemize}

\subsection{4. Run Locally and Build for Web}
\begin{lstlisting}
# Start web development server
npx expo start --web

# Or run with Expo for mobile / cross-platform testing
npx expo start

# Export static production bundle for Netlify (outputs to dist/)
npx expo export --platform web
\end{lstlisting}
\textit{(Local testing tip: to test full login and dashboard flows locally with a personal Google account, temporarily set \texttt{EXPO\_PUBLIC\_ALLOWED\_DOMAIN=gmail.com} in \texttt{.env} and restart the server, then restore \texttt{hbplus.fit} before pushing.)}

\section{Authentication Flow}
\begin{enumerate}[leftmargin=1.6em,itemsep=3pt]
  \item \textbf{Login Screen (\texttt{/login}):} The user opens the application and sees the login card with a \textbf{Continue with Google} button.
  \item \textbf{Loading State:} Selecting Google Sign-In sets \texttt{isSigningIn} to display a loading indicator while authentication runs (\texttt{signInWithGoogleWeb} on web; Google auth request + \texttt{signInWithGoogleIdToken} on mobile).
  \item \textbf{Firebase Authentication \& Domain Check:} Firebase completes Google OAuth 2.0 and returns the authenticated user profile. \texttt{AuthContext} validates the email domain via \texttt{src/utils/domainValidator.ts}.
  \item \textbf{Profile Sync \& RBAC Assignment:} If the email belongs to \texttt{@hbplus.fit}, the app upserts the user profile in Cloud Firestore under \texttt{users/\{uid\}} and assigns \texttt{Admin} (if listed in \texttt{EXPO\_PUBLIC\_ADMIN\_EMAILS}) or \texttt{User} otherwise.
  \item \textbf{Protected Dashboard \& Sign-Out:} Authorized users access the protected dashboard (\texttt{RoleBadge}, user profile details, and sign-out controls). Unauthenticated direct visits to protected routes redirect to \texttt{/login}, and signing out clears the session and returns to \texttt{/login}.
\end{enumerate}

\section{How Domain Restriction Works}
\begin{itemize}[leftmargin=1.5em,itemsep=3pt]
  \item Domain validation is implemented in \texttt{src/utils/domainValidator.ts} (\texttt{getAllowedDomain} and \texttt{isEmailInAllowedDomain}) and enforced in \texttt{AuthContext} (\texttt{enforceDomainAndSync} and the auth state listener).
  \item The authenticated email is normalized (trimmed and lowercased) and verified to contain a non-empty local part before \texttt{@} and an exact match against \texttt{EXPO\_PUBLIC\_ALLOWED\_DOMAIN} (defaulting to \texttt{hbplus.fit}).
  \item \textbf{Allowed (\texttt{@hbplus.fit}):} The session stays active, the \texttt{users/\{uid\}} record is synced in Firestore, and dashboard access is allowed.
  \item \textbf{Rejected (any non-\texttt{@hbplus.fit} domain, such as \texttt{@gmail.com}):} The app immediately signs out the session (\texttt{signOutCurrentUser}), clears user state, prevents dashboard access, and displays:\\
  \emph{``Access restricted. Please login using your official domain email.''}
\end{itemize}

\section{Project Structure}
\begin{lstlisting}
hbplus-domain-auth/
|-- app/
|   |-- _layout.tsx
|   |-- index.tsx
|   |-- login.tsx
|   |-- dashboard.tsx
|   `-- (protected)/
|       |-- _layout.tsx
|       `-- dashboard.tsx
|-- src/
|   |-- components/
|   |   |-- GoogleSignInButton.tsx
|   |   |-- ProtectedRoute.tsx
|   |   `-- RoleBadge.tsx
|   |-- config/
|   |   `-- firebase.ts
|   |-- context/
|   |   `-- AuthContext.tsx
|   |-- services/
|   |   |-- authService.ts
|   |   `-- userService.ts
|   | `-- utils/
|       `-- domainValidator.ts
|-- public/
|   `-- _redirects
|-- .env.example
`-- package.json
\end{document}
