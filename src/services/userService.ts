import { db } from '@/config/firebase';
import {
  normalizeEmail,
  resolveInitialRole,
  type UserRole,
} from '@/utils/domainValidator';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL: string | null;
  role: UserRole;
  createdAt: Timestamp | null;
  lastLoginAt: Timestamp | null;
}

const USERS_COLLECTION = 'users';

export async function upsertUserProfile(
  firebaseUser: FirebaseUser
): Promise<UserProfile> {
  const normalizedEmail = normalizeEmail(firebaseUser.email);
  const displayName =
    firebaseUser.displayName?.trim() ||
    normalizedEmail.split('@')[0] ||
    'HBPlus Member';
  const photoURL = firebaseUser.photoURL ?? null;

  const userDocRef = doc(db, USERS_COLLECTION, firebaseUser.uid);
  const existingSnapshot = await getDoc(userDocRef);

  if (!existingSnapshot.exists()) {
    const initialRole = resolveInitialRole(normalizedEmail);
    await setDoc(userDocRef, {
      uid: firebaseUser.uid,
      name: displayName,
      email: normalizedEmail,
      photoURL,
      role: initialRole,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    });
  } else {
    const existingData = existingSnapshot.data() as Partial<UserProfile>;
    const configuredAdminRole = resolveInitialRole(normalizedEmail);
    const nextRole: UserRole =
      existingData.role === 'Admin' || configuredAdminRole === 'Admin'
        ? 'Admin'
        : existingData.role === 'User'
          ? 'User'
          : 'User';

    await updateDoc(userDocRef, {
      name: displayName,
      email: normalizedEmail,
      photoURL,
      role: nextRole,
      lastLoginAt: serverTimestamp(),
    });
  }

  const updatedSnapshot = await getDoc(userDocRef);
  const data = updatedSnapshot.data() as Partial<UserProfile> | undefined;

  return {
    uid: firebaseUser.uid,
    name: data?.name ?? displayName,
    email: data?.email ?? normalizedEmail,
    photoURL: data?.photoURL ?? photoURL,
    role: data?.role === 'Admin' ? 'Admin' : 'User',
    createdAt: data?.createdAt ?? null,
    lastLoginAt: data?.lastLoginAt ?? null,
  };
}

export async function fetchWorkspaceUsers(maxCount = 25): Promise<UserProfile[]> {
  const usersQuery = query(collection(db, USERS_COLLECTION), limit(maxCount));
  const snapshot = await getDocs(usersQuery);

  return snapshot.docs.map((docSnap) => {
    const raw = docSnap.data() as Partial<UserProfile>;
    return {
      uid: raw.uid ?? docSnap.id,
      name: raw.name ?? 'Member',
      email: raw.email ?? '',
      photoURL: raw.photoURL ?? null,
      role: raw.role === 'Admin' ? 'Admin' : 'User',
      createdAt: raw.createdAt ?? null,
      lastLoginAt: raw.lastLoginAt ?? null,
    };
  });
}

export async function setMemberRole(
  targetUid: string,
  role: UserRole
): Promise<void> {
  const targetRef = doc(db, USERS_COLLECTION, targetUid);
  await updateDoc(targetRef, { role });
}
