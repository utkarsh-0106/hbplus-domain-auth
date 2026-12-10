import { auth, validateFirebaseEnv } from '@/config/firebase';
import {
  isWebPlatform,
  signInWithGoogleIdToken,
  signInWithGoogleWeb,
  signOutCurrentUser,
  useGoogleMobileAuthRequest,
} from '@/services/authService';
import { upsertUserProfile, type UserProfile } from '@/services/userService';
import {
  DOMAIN_RESTRICTED_MESSAGE,
  getAllowedDomain,
  isEmailInAllowedDomain,
  normalizeEmail,
} from '@/utils/domainValidator';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  isAuthorized: boolean;
  isInitializing: boolean;
  isSigningIn: boolean;
  errorMessage: string | null;
  envWarning: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const rejectingInvalidDomainRef = useRef<boolean>(false);

  const {
    request: mobileRequest,
    response: mobileResponse,
    promptAsync: promptMobileGoogle,
    isMobileGoogleConfigured,
  } = useGoogleMobileAuthRequest();

  const envWarning = useMemo(() => {
    const check = validateFirebaseEnv();
    if (check.isValid) {
      return null;
    }
    return `Missing Firebase environment configuration: ${check.missingKeys.join(', ')}. Copy .env.example to .env and populate values.`;
  }, []);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const enforceDomainAndSync = useCallback(
    async (user: FirebaseUser): Promise<UserProfile | null> => {
      const allowedDomain = getAllowedDomain();
      const email = normalizeEmail(user.email);

      if (!isEmailInAllowedDomain(email, allowedDomain)) {
        rejectingInvalidDomainRef.current = true;
        setProfile(null);
        setFirebaseUser(null);
        setErrorMessage(DOMAIN_RESTRICTED_MESSAGE);
        try {
          await signOutCurrentUser();
        } finally {
          rejectingInvalidDomainRef.current = false;
        }
        return null;
      }

      const syncedProfile = await upsertUserProfile(user);
      setProfile(syncedProfile);
      setErrorMessage(null);
      return syncedProfile;
    },
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (rejectingInvalidDomainRef.current) {
        setIsInitializing(false);
        return;
      }

      if (!user) {
        setFirebaseUser(null);
        setProfile(null);
        setIsInitializing(false);
        return;
      }

      try {
        const allowedDomain = getAllowedDomain();
        if (!isEmailInAllowedDomain(user.email, allowedDomain)) {
          rejectingInvalidDomainRef.current = true;
          setFirebaseUser(null);
          setProfile(null);
          setErrorMessage(DOMAIN_RESTRICTED_MESSAGE);
          await signOutCurrentUser();
          rejectingInvalidDomainRef.current = false;
          setIsInitializing(false);
          return;
        }

        setFirebaseUser(user);
        const syncedProfile = await upsertUserProfile(user);
        setProfile(syncedProfile);
      } catch {
        setErrorMessage(
          'Unable to verify your session right now. Please try signing in again.'
        );
      } finally {
        setIsInitializing(false);
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!mobileResponse) {
      return;
    }

    if (mobileResponse.type === 'dismiss' || mobileResponse.type === 'cancel') {
      setIsSigningIn(false);
      return;
    }

    if (mobileResponse.type === 'error') {
      setIsSigningIn(false);
      setErrorMessage(
        mobileResponse.error?.message ||
          'Google Sign-In was interrupted on mobile. Please try again.'
      );
      return;
    }

    if (mobileResponse.type === 'success') {
      const idToken =
        mobileResponse.authentication?.idToken ??
        mobileResponse.params?.id_token;

      if (!idToken) {
        setIsSigningIn(false);
        setErrorMessage(
          'Google did not return an ID token. Check EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in your .env file.'
        );
        return;
      }

      (async () => {
        try {
          const credential = await signInWithGoogleIdToken(idToken);
          const synced = await enforceDomainAndSync(credential.user);
          if (synced) {
            setFirebaseUser(credential.user);
          }
        } catch {
          setErrorMessage(
            'Google authentication failed. Verify Firebase Google sign-in provider settings.'
          );
        } finally {
          setIsSigningIn(false);
        }
      })();
    }
  }, [mobileResponse, enforceDomainAndSync]);

  const signInWithGoogle = useCallback(async () => {
    setErrorMessage(null);
    setIsSigningIn(true);

    try {
      if (isWebPlatform()) {
        const credential = await signInWithGoogleWeb();
        const synced = await enforceDomainAndSync(credential.user);
        if (synced) {
          setFirebaseUser(credential.user);
        }
        setIsSigningIn(false);
        return;
      }

      if (!isMobileGoogleConfigured || !mobileRequest) {
        setIsSigningIn(false);
        setErrorMessage(
          'Mobile Google OAuth is not configured. Set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in .env.'
        );
        return;
      }

      await promptMobileGoogle();
    } catch (err: unknown) {
      setIsSigningIn(false);
      const firebaseError = err as { code?: string };
      if (
        firebaseError?.code === 'auth/popup-closed-by-user' ||
        firebaseError?.code === 'auth/cancelled-popup-request'
      ) {
        setErrorMessage('Sign-in popup closed before completion.');
      } else {
        setErrorMessage(
          'Unable to complete Google Sign-In. Please check your configuration and try again.'
        );
      }
    }
  }, [enforceDomainAndSync, isMobileGoogleConfigured, mobileRequest, promptMobileGoogle]);

  const signOut = useCallback(async () => {
    setErrorMessage(null);
    setIsSigningIn(false);
    await signOutCurrentUser();
    setFirebaseUser(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      return;
    }
    const synced = await enforceDomainAndSync(currentUser);
    if (synced) {
      setFirebaseUser(currentUser);
    }
  }, [enforceDomainAndSync]);

  const isAuthorized = Boolean(
    firebaseUser &&
      profile &&
      isEmailInAllowedDomain(profile.email, getAllowedDomain())
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      firebaseUser,
      profile,
      isAuthorized,
      isInitializing,
      isSigningIn,
      errorMessage,
      envWarning,
      signInWithGoogle,
      signOut,
      clearError,
      refreshProfile,
    }),
    [
      firebaseUser,
      profile,
      isAuthorized,
      isInitializing,
      isSigningIn,
      errorMessage,
      envWarning,
      signInWithGoogle,
      signOut,
      clearError,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
