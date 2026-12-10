import { auth } from '@/config/firebase';
import { DOMAIN_RESTRICTED_MESSAGE } from '@/utils/domainValidator';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
  signOut as firebaseSignOut,
  type UserCredential,
} from 'firebase/auth';
import { Platform } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

export function useGoogleMobileAuthRequest() {
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  const androidClientId = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;

  const isMobilePlatform = Platform.OS !== 'web';
  const hasAnyClientId = Boolean(webClientId || iosClientId || androidClientId);

  const authHook = Google.useAuthRequest(
    isMobilePlatform && hasAnyClientId
      ? {
          clientId: webClientId || undefined,
          webClientId: webClientId || undefined,
          iosClientId: iosClientId || webClientId || undefined,
          androidClientId: androidClientId || webClientId || undefined,
          scopes: ['profile', 'email'],
        }
      : {
          clientId: 'disabled-on-web',
          webClientId: 'disabled-on-web',
          scopes: ['profile', 'email'],
        }
  );

  if (!isMobilePlatform) {
    return {
      request: null,
      response: null,
      promptAsync: async () => null,
      isMobileGoogleConfigured: false,
    };
  }

  const [request, response, promptAsync] = authHook;
  return {
    request: hasAnyClientId ? request : null,
    response: hasAnyClientId ? response : null,
    promptAsync,
    isMobileGoogleConfigured: hasAnyClientId,
  };
}

export async function signInWithGoogleWeb(): Promise<UserCredential> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({
    prompt: 'select_account',
    hd: process.env.EXPO_PUBLIC_ALLOWED_DOMAIN || 'hbplus.fit',
  });
  return signInWithPopup(auth, provider);
}

export async function signInWithGoogleIdToken(
  idToken: string
): Promise<UserCredential> {
  const credential = GoogleAuthProvider.credential(idToken);
  return signInWithCredential(auth, credential);
}

export async function signOutCurrentUser(): Promise<void> {
  await firebaseSignOut(auth);
}

export function isWebPlatform(): boolean {
  return Platform.OS === 'web';
}

export { DOMAIN_RESTRICTED_MESSAGE };
